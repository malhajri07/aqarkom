import { Router } from 'express';
import { z } from 'zod';
import {
  addVerificationDocument,
  attachLicenseToListing,
  createListing,
  getLicenseStatus,
  getListing,
  getMarketplaceSummary,
  listAdLicenses,
  listListings,
  recommendListingsForRequest,
  updateListingStatus,
  updateVerificationStatus,
} from '../services/listingService.js';
import { getListingsWithinIsochrone, getListingsByBboxOrPolygon } from '../services/geoService.js';
import { createBuyerRequest, getBuyerRequest, listBuyerRequests } from '../services/buyerRequestService.js';
import { generateMatchesForRequest, recommendListings, respondToMatch } from '../services/matchingService.js';
import { attemptRenewal, createRentalContract } from '../services/rentalService.js';
import { resetStore } from '../data/store.js';
import {
  createClientProfile,
  listAgentEngagements,
  listClientProfiles,
  listMarketingCampaigns,
  scheduleAgentEngagement,
  updateClientProfileStatus,
  upsertMarketingCampaign,
} from '../services/engagementService.js';

/**
 * Central API router reflecting the upstream CRM routing structure while layering in Aqarkom-specific domains.
 * Each route below carries explicit documentation to clarify the business capability it unlocks.
 */
const router = Router();

const listingCreateSchema = z.object({
  ownerId: z.string(),
  purpose: z.enum(['SALE', 'RENT']),
  category: z.enum(['APARTMENT', 'VILLA', 'LAND', 'OFFICE', 'RETAIL', 'WAREHOUSE', 'FARM', 'CHALET', 'OTHER']),
  price: z.number().int().nonnegative(),
  beds: z.number().int().nonnegative().optional(),
  baths: z.number().int().nonnegative().optional(),
  areaSqm: z.number().nonnegative().optional(),
  lat: z.number(),
  lng: z.number(),
  districtId: z.string().optional(),
  languageCode: z.string().optional(),
  adLicenseId: z.string().optional(),
  verifiedAt: z.string().datetime().optional(),
  media: z.any().optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'UNPUBLISHED']).optional(),
});

// Provide a lightweight liveness indicator for monitoring systems and smoke tests.
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Surface listings with optional filters so brokers can retrieve inventory snapshots.
router.get('/listings', (req, res) => {
  const listings = listListings({
    purpose: req.query.purpose as string | undefined,
    category: req.query.category as string | undefined,
    minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
    maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
    beds: req.query.beds ? Number(req.query.beds) : undefined,
    baths: req.query.baths ? Number(req.query.baths) : undefined,
    districts: req.query.districts ? String(req.query.districts).split(',') : undefined,
    status: req.query.status as 'DRAFT' | 'ACTIVE' | 'UNPUBLISHED' | undefined,
  });
  res.json({ data: listings });
});

// Create a new listing draft while inheriting validation behavior from the CRM baseline.
router.post('/listings', (req, res, next) => {
  try {
    const payload = listingCreateSchema.parse(req.body);
    const listing = createListing(payload);
    res.status(201).json(listing);
  } catch (error) {
    next(error);
  }
});

// Fetch a single listing for detail views or QC checks.
router.get('/listings/:id', (req, res, next) => {
  try {
    const listing = getListing(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    res.json(listing);
  } catch (error) {
    next(error);
  }
});

// Transition listing lifecycle states with license gating enforced downstream.
router.patch('/listings/:id/status', (req, res, next) => {
  try {
    const schema = z.object({ status: z.enum(['DRAFT', 'ACTIVE', 'UNPUBLISHED']) });
    const payload = schema.parse(req.body);
    const listing = updateListingStatus(req.params.id, payload.status);
    res.json(listing);
  } catch (error) {
    next(error);
  }
});

// Enumerate all known ad licenses to power compliance watchlists.
router.get('/ad-licenses', (_req, res) => {
  res.json({ data: listAdLicenses() });
});

// Attach a REGA license to a listing, ensuring publish readiness.
router.post('/ad-licenses/attach', (req, res, next) => {
  const schema = z.object({
    listingId: z.string(),
    number: z.string(),
    holderName: z.string(),
    issuer: z.string().optional(),
    issuedAt: z.string().datetime().optional(),
    expiresAt: z.string().datetime(),
  });
  try {
    const payload = schema.parse(req.body);
    const license = attachLicenseToListing(payload);
    res.json(license);
  } catch (error) {
    next(error);
  }
});

// Query the mock REGA status endpoint to mirror external validation flows.
router.get('/ad-licenses/:number/status', (req, res, next) => {
  try {
    const status = getLicenseStatus(req.params.number);
    res.json(status);
  } catch (error) {
    next(error);
  }
});

// Aggregate portfolio insights for dashboards and leadership reviews.
router.get('/insights/summary', (_req, res) => {
  res.json(getMarketplaceSummary());
});

// Support faceted search and optional geo filters for map-first experiences.
router.get('/search', (req, res, next) => {
  try {
    const listings = listListings({
      purpose: req.query.purpose as string | undefined,
      category: req.query.category as string | undefined,
      minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
      maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
      beds: req.query.beds ? Number(req.query.beds) : undefined,
      baths: req.query.baths ? Number(req.query.baths) : undefined,
      districts: req.query.districts ? String(req.query.districts).split(',') : undefined,
    });

    if (req.query.bbox || req.query.polygon) {
      const geoListings = getListingsByBboxOrPolygon({
        bbox: req.query.bbox as string | undefined,
        polygon: req.query.polygon as string | undefined,
      });
      return res.json({ data: geoListings });
    }

    res.json({ data: listings });
  } catch (error) {
    next(error);
  }
});

// Generate a mock drive-time polygon and list the listings reachable within the window.
router.post('/search/isochrone', (req, res, next) => {
  const schema = z.object({
    origin: z.object({ lat: z.number(), lng: z.number() }),
    minutes: z.number().min(1).max(120),
    profile: z.enum(['driving', 'walking', 'cycling']).default('driving'),
  });

  try {
    const payload = schema.parse(req.body);
    const response = getListingsWithinIsochrone(payload);
    res.json(response);
  } catch (error) {
    next(error);
  }
});

// Accept verification artifacts uploaded by brokers for QC review.
router.post('/listings/:id/verification-docs', (req, res, next) => {
  const schema = z.object({
    kind: z.enum(['TITLE_DEED', 'AUTHORIZATION', 'LOCATION_PROOF', 'OTHER']),
    url: z.string().url(),
    notes: z.string().optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const doc = addVerificationDocument({ ...payload, listingId: req.params.id });
    res.status(201).json(doc);
  } catch (error) {
    next(error);
  }
});

// Approve or reject listing verification to drive badge rendering.
router.post('/listings/:id/verify', (req, res, next) => {
  const schema = z.object({
    action: z.enum(['APPROVE', 'REJECT']),
    notes: z.string().optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const listing = updateVerificationStatus(req.params.id, payload.action, payload.notes);
    res.json(listing);
  } catch (error) {
    next(error);
  }
});

// List buyer requests so brokers can triage demand quickly.
router.get('/buyer-requests', (_req, res) => {
  res.json({ data: listBuyerRequests() });
});

// Capture a new buyer requirement, enabling downstream matching workflows.
router.post('/buyer-requests', (req, res, next) => {
  const schema = z.object({
    userId: z.string(),
    purpose: z.enum(['SALE', 'RENT']),
    category: z.enum(['APARTMENT', 'VILLA', 'LAND', 'OFFICE', 'RETAIL', 'WAREHOUSE', 'FARM', 'CHALET', 'OTHER']),
    minPrice: z.number().int().nonnegative().optional(),
    maxPrice: z.number().int().nonnegative().optional(),
    beds: z.number().int().nonnegative().optional(),
    districts: z.array(z.string()),
    notes: z.string().optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const request = createBuyerRequest(payload);
    res.status(201).json(request);
  } catch (error) {
    next(error);
  }
});

// Expose the client intake pipeline so agents can prioritize high-intent leads.
router.get('/client-profiles', (_req, res) => {
  res.json({ data: listClientProfiles() });
});

// Persist a brand new client profile sourced from portal or concierge conversations.
router.post('/client-profiles', (req, res, next) => {
  const schema = z.object({
    fullName: z.string().min(2),
    phone: z.string().min(6),
    email: z.string().email().optional(),
    preferredLanguage: z.enum(['ar', 'en']).default('ar'),
    purpose: z.enum(['SALE', 'RENT']),
    category: z.enum(['APARTMENT', 'VILLA', 'LAND', 'OFFICE', 'RETAIL', 'WAREHOUSE', 'FARM', 'CHALET', 'OTHER']),
    budgetMin: z.number().int().nonnegative().optional(),
    budgetMax: z.number().int().nonnegative().optional(),
    preferredDistricts: z.array(z.string()).optional(),
    notes: z.string().optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const profile = createClientProfile(payload);
    res.status(201).json(profile);
  } catch (error) {
    next(error);
  }
});

// Advance the pipeline stage for a client as the relationship matures.
router.patch('/client-profiles/:id/status', (req, res, next) => {
  const schema = z.object({
    status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'CLOSED']),
    contactedAt: z.string().datetime().optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const profile = updateClientProfileStatus(req.params.id, payload.status, payload.contactedAt);
    res.json(profile);
  } catch (error) {
    next(error);
  }
});

// Provide a consolidated engagement calendar to coordinate outreach cadence.
router.get('/agent-engagements', (_req, res) => {
  res.json({ data: listAgentEngagements() });
});

// Schedule a follow-up touch point aligned with the concierge playbooks.
router.post('/agent-engagements', (req, res, next) => {
  const schema = z.object({
    clientId: z.string(),
    agentId: z.string().default('agent-001'),
    channel: z.enum(['CALL', 'WHATSAPP', 'MEETING', 'EMAIL']),
    summary: z.string().min(3),
    scheduledFor: z.string().datetime(),
    outcome: z.enum(['PENDING', 'COMPLETED']).optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const engagement = scheduleAgentEngagement(payload);
    res.status(201).json(engagement);
  } catch (error) {
    next(error);
  }
});

// Publish the marketing roadmap so growth squads can orchestrate campaigns alongside agents.
router.get('/campaigns', (_req, res) => {
  res.json({ data: listMarketingCampaigns() });
});

// Create or update a marketing campaign entry with budget, channel, and objective metadata.
router.post('/campaigns', (req, res, next) => {
  const schema = z.object({
    id: z.string().optional(),
    name: z.string().min(3),
    channel: z.enum(['SMS', 'WHATSAPP', 'SOCIAL', 'EMAIL']),
    status: z.enum(['PLANNED', 'ACTIVE', 'COMPLETED']),
    objective: z.string().min(3),
    budget: z.number().int().nonnegative(),
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
    leadsGenerated: z.number().int().nonnegative().optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const campaign = upsertMarketingCampaign(payload);
    res.status(payload.id ? 200 : 201).json(campaign);
  } catch (error) {
    next(error);
  }
});

// Fetch a single buyer request for detail inspection or follow-up.
router.get('/buyer-requests/:id', (req, res, next) => {
  try {
    const request = getBuyerRequest(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Buyer request not found' });
    }
    res.json(request);
  } catch (error) {
    next(error);
  }
});

// Materialize recommendation scores tailored to the buyer's intent.
router.get('/buyer-requests/:id/matches', (req, res, next) => {
  try {
    const matches = generateMatchesForRequest(req.params.id);
    res.json({ data: matches });
  } catch (error) {
    next(error);
  }
});

// Persist broker responses against a match record to close the loop with the buyer.
router.post('/matches/:id/respond', (req, res, next) => {
  const schema = z.object({
    message: z.string().optional(),
    listingId: z.string().optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const match = respondToMatch(req.params.id, payload);
    res.json(match);
  } catch (error) {
    next(error);
  }
});

// Trigger dedicated recommendations for a single buyer request, mirroring CRM concierge behavior.
router.post('/recommendations/:requestId', (req, res, next) => {
  try {
    const recommendations = recommendListingsForRequest(req.params.requestId);
    res.json({ data: recommendations });
  } catch (error) {
    next(error);
  }
});

// Provide a portfolio-wide recommendations feed for the intelligence console.
router.get('/recommendations', (_req, res) => {
  res.json({ data: recommendListings() });
});

// Create a rental contract while capturing Ejar metadata for compliance reporting.
router.post('/rental-contracts', (req, res, next) => {
  const schema = z.object({
    listingId: z.string(),
    city: z.string(),
    ejarId: z.string().optional(),
    ejarStatus: z.enum(['PENDING', 'REGISTERED']).optional(),
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
    monthlyRent: z.number().int().nonnegative(),
    freezeCheck: z.boolean().optional(),
  });

  try {
    const payload = schema.parse(req.body);
    const contract = createRentalContract(payload);
    res.status(201).json(contract);
  } catch (error) {
    next(error);
  }
});

// Attempt a renewal and enforce the Riyadh rent freeze policy window.
router.post('/rental-contracts/:id/renewals', (req, res, next) => {
  const schema = z.object({ proposedRent: z.number().int().nonnegative() });
  try {
    const payload = schema.parse(req.body);
    const contract = attemptRenewal(req.params.id, payload.proposedRent);
    res.json(contract);
  } catch (error) {
    next(error);
  }
});

// Reset the in-memory store; invaluable during integration testing sessions.
router.post('/reset', (_req, res) => {
  resetStore();
  res.json({ status: 'reset' });
});

export default router;
