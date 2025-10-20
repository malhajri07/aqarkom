import dayjs from 'dayjs';
import { randomUUID } from 'node:crypto';
import store from '../data/store.js';
import {
  AdLicense,
  DistrictInsight,
  LicenseAlert,
  Listing,
  ListingStatus,
  LicenseStatus,
  MarketplaceSummary,
  Recommendation,
  VerificationDocument,
  ClientProfileStatus,
} from '../types.js';
import { getTopMatchesForRequest, recommendListings } from './matchingService.js';

/**
 * Determine whether a license is valid for activation by checking its status and expiry horizon.
 */
const isLicenseActive = (license: AdLicense) => {
  if (license.status !== 'ACTIVE') return false;
  return dayjs(license.expiresAt).isAfter(dayjs());
};

/**
 * Guard helper that throws a LICENSE_REQUIRED error when a listing lacks an active ad license.
 */
const requireActiveLicense = (listing: Listing) => {
  if (!listing.adLicenseId) {
    throw Object.assign(new Error('LICENSE_REQUIRED'), {
      status: 422,
      code: 'LICENSE_REQUIRED',
    });
  }

  const license = store.adLicenses.find((l) => l.id === listing.adLicenseId);
  if (!license || !isLicenseActive(license)) {
    throw Object.assign(new Error('LICENSE_REQUIRED'), {
      status: 422,
      code: 'LICENSE_REQUIRED',
    });
  }
};

/**
 * Filter the in-memory listings collection by the supplied facets to support search experiences.
 */
export const listListings = (filters: {
  purpose?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  baths?: number;
  furnished?: boolean;
  districts?: string[];
  status?: ListingStatus;
} = {}): Listing[] => {
  const { purpose, category, minPrice, maxPrice, beds, baths, districts, status } = filters;
  return store.listings.filter((listing) => {
    if (purpose && listing.purpose !== purpose) return false;
    if (category && listing.category !== category) return false;
    if (typeof minPrice === 'number' && listing.price < minPrice) return false;
    if (typeof maxPrice === 'number' && listing.price > maxPrice) return false;
    if (typeof beds === 'number' && (listing.beds ?? 0) < beds) return false;
    if (typeof baths === 'number' && (listing.baths ?? 0) < baths) return false;
    if (districts && districts.length > 0 && (!listing.districtId || !districts.includes(listing.districtId))) {
      return false;
    }
    if (status && listing.status !== status) return false;
    return true;
  });
};

/**
 * Retrieve a single listing entity for detail views or downstream operations.
 */
export const getListing = (id: string): Listing | undefined => {
  return store.listings.find((listing) => listing.id === id);
};

/**
 * Create a listing while defaulting key metadata and enforcing license checks when activating immediately.
 */
export const createListing = (input: Omit<Listing, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'languageCode'> & {
  languageCode?: string;
  status?: ListingStatus;
}): Listing => {
  const id = randomUUID();
  const now = dayjs().toISOString();
  const status: ListingStatus = input.status ?? 'DRAFT';

  if (status === 'ACTIVE') {
    requireActiveLicense({ ...input, id, createdAt: now, updatedAt: now, status, languageCode: input.languageCode ?? 'ar' });
  }

  const listing: Listing = {
    id,
    ownerId: input.ownerId,
    purpose: input.purpose,
    category: input.category,
    price: input.price,
    beds: input.beds,
    baths: input.baths,
    areaSqm: input.areaSqm,
    lat: input.lat,
    lng: input.lng,
    districtId: input.districtId,
    languageCode: input.languageCode ?? 'ar',
    adLicenseId: input.adLicenseId,
    verifiedAt: input.verifiedAt,
    media: input.media,
    status,
    createdAt: now,
    updatedAt: now,
  };

  store.listings.unshift(listing);
  return listing;
};

/**
 * Transition the status of an existing listing, verifying license eligibility when moving to ACTIVE.
 */
export const updateListingStatus = (id: string, status: ListingStatus): Listing => {
  const listing = getListing(id);
  if (!listing) {
    throw Object.assign(new Error('Listing not found'), { status: 404 });
  }

  if (status === 'ACTIVE') {
    requireActiveLicense(listing);
  }

  listing.status = status;
  listing.updatedAt = dayjs().toISOString();
  return listing;
};

/**
 * Attach or upsert a license record and tie it to a listing, aligning with REGA compliance workflows.
 */
export const attachLicenseToListing = (payload: {
  listingId: string;
  number: string;
  holderName: string;
  issuer?: string;
  issuedAt?: string;
  expiresAt: string;
}): AdLicense => {
  const listing = getListing(payload.listingId);
  if (!listing) {
    throw Object.assign(new Error('Listing not found'), { status: 404 });
  }

  let license = store.adLicenses.find((l) => l.number === payload.number);
  const now = dayjs().toISOString();
  if (!license) {
    license = {
      id: randomUUID(),
      number: payload.number,
      holderName: payload.holderName,
      issuer: payload.issuer ?? 'REGA',
      issuedAt: payload.issuedAt ?? now,
      expiresAt: payload.expiresAt,
      status: dayjs(payload.expiresAt).isAfter(dayjs()) ? 'ACTIVE' : 'EXPIRED',
      listingId: payload.listingId,
    };
    store.adLicenses.push(license);
  } else {
    license.holderName = payload.holderName;
    license.issuer = payload.issuer ?? license.issuer;
    license.issuedAt = payload.issuedAt ?? license.issuedAt;
    license.expiresAt = payload.expiresAt;
    license.status = dayjs(payload.expiresAt).isAfter(dayjs()) ? 'ACTIVE' : 'EXPIRED';
    license.listingId = payload.listingId;
  }

  listing.adLicenseId = license.id;
  listing.updatedAt = now;

  if (listing.status === 'ACTIVE' && !isLicenseActive(license)) {
    listing.status = 'UNPUBLISHED';
  }

  return license;
};

/**
 * Provide a REGA-style status response for the given license number, defaulting to REVOKED when unknown.
 */
export const getLicenseStatus = (number: string): { number: string; status: LicenseStatus; holderName?: string } => {
  const license = store.adLicenses.find((l) => l.number === number);
  if (!license) {
    return { number, status: 'REVOKED' };
  }

  if (!isLicenseActive(license)) {
    return { number: license.number, status: license.status, holderName: license.holderName };
  }

  return { number: license.number, status: 'ACTIVE', holderName: license.holderName };
};

/**
 * Persist a verification document so QC teams can evaluate the supporting evidence.
 */
export const addVerificationDocument = (payload: {
  listingId: string;
  kind: VerificationDocument['kind'];
  url: string;
  notes?: string;
}): VerificationDocument => {
  const listing = getListing(payload.listingId);
  if (!listing) {
    throw Object.assign(new Error('Listing not found'), { status: 404 });
  }

  const document: VerificationDocument = {
    id: randomUUID(),
    listingId: payload.listingId,
    kind: payload.kind,
    url: payload.url,
    status: 'PENDING',
    notes: payload.notes,
    createdAt: dayjs().toISOString(),
  };

  store.verificationDocs.push(document);
  return document;
};

/**
 * Update verification status across all documents for a listing and reflect the result on the listing entity.
 */
export const updateVerificationStatus = (listingId: string, action: 'APPROVE' | 'REJECT', notes?: string): Listing => {
  const listing = getListing(listingId);
  if (!listing) {
    throw Object.assign(new Error('Listing not found'), { status: 404 });
  }

  store.verificationDocs
    .filter((doc) => doc.listingId === listingId)
    .forEach((doc) => {
      doc.status = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      if (notes) doc.notes = notes;
    });

  listing.verifiedAt = action === 'APPROVE' ? dayjs().toISOString() : undefined;
  listing.updatedAt = dayjs().toISOString();
  if (action === 'REJECT') {
    listing.status = 'UNPUBLISHED';
  }

  return listing;
};

/**
 * Translate raw match candidates into the lightweight recommendation shape consumed by the API.
 */
export const recommendListingsForRequest = (requestId: string): Recommendation[] => {
  const matches = getTopMatchesForRequest(requestId, 5);
  return matches.map((candidate) => ({
    listingId: candidate.listing.id,
    score: candidate.score,
    reason: candidate.reason,
  }));
};

/**
 * Return licenses ordered by expiry date so compliance dashboards highlight the most urgent cases.
 */
export const listAdLicenses = (): AdLicense[] => {
  return [...store.adLicenses].sort((a, b) => dayjs(a.expiresAt).valueOf() - dayjs(b.expiresAt).valueOf());
};

/**
 * Normalize license data into the alert DTO expected by the insights layer.
 */
const toLicenseAlert = (license: AdLicense): LicenseAlert => ({
  id: license.id,
  number: license.number,
  holderName: license.holderName,
  status: license.status,
  expiresAt: license.expiresAt,
  listingId: license.listingId,
  daysUntilExpiry: dayjs(license.expiresAt).diff(dayjs(), 'day'),
});

/**
 * Calculate a median while handling empty sets, mirroring analytics requirements from the CRM source.
 */
const computeMedian = (values: number[]): number | null => {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Math.round((sorted[middle - 1] + sorted[middle]) / 2);
  }
  return sorted[middle];
};

/**
 * Derive district-level KPIs to power the insights panel in the intelligence console.
 */
const buildDistrictInsights = (listings: Listing[]): DistrictInsight[] => {
  const accumulator = new Map<string, { total: number; count: number }>();
  listings.forEach((listing) => {
    if (!listing.districtId) return;
    const current = accumulator.get(listing.districtId) ?? { total: 0, count: 0 };
    current.total += listing.price;
    current.count += 1;
    accumulator.set(listing.districtId, current);
  });

  return Array.from(accumulator.entries())
    .map<DistrictInsight>(([districtId, { total, count }]) => ({
      districtId,
      activeListings: count,
      averagePrice: count > 0 ? Math.round(total / count) : null,
    }))
    .sort((a, b) => b.activeListings - a.activeListings)
    .slice(0, 5);
};

/**
 * Summarize top-line marketplace metrics spanning listings, licenses, and recommendations.
 */
export const getMarketplaceSummary = (): MarketplaceSummary => {
  const listings = [...store.listings];
  const activeListings = listings.filter((listing) => listing.status === 'ACTIVE');
  const draftListings = listings.filter((listing) => listing.status === 'DRAFT');
  const unpublishedListings = listings.filter((listing) => listing.status === 'UNPUBLISHED');
  const verifiedListings = listings.filter((listing) => Boolean(listing.verifiedAt));

  const activePrices = activeListings.map((listing) => listing.price);
  const minPrice = activePrices.length > 0 ? Math.min(...activePrices) : null;
  const maxPrice = activePrices.length > 0 ? Math.max(...activePrices) : null;
  const averagePrice =
    activePrices.length > 0 ? Math.round(activePrices.reduce((sum, price) => sum + price, 0) / activePrices.length) : null;

  const now = dayjs();
  const expiringLicenses = store.adLicenses
    .filter((license) => dayjs(license.expiresAt).isAfter(now) && dayjs(license.expiresAt).diff(now, 'day') <= 60)
    .map(toLicenseAlert)
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);

  const expiredLicenses = store.adLicenses
    .filter((license) => !dayjs(license.expiresAt).isAfter(now))
    .map(toLicenseAlert)
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);

  const summary: MarketplaceSummary = {
    totals: {
      allListings: listings.length,
      activeListings: activeListings.length,
      draftListings: draftListings.length,
      unpublishedListings: unpublishedListings.length,
      verifiedListings: verifiedListings.length,
    },
    buyerRequests: {
      open: store.buyerRequests.filter((request) => request.status === 'OPEN').length,
      matched: store.buyerRequests.filter((request) => request.status === 'MATCHED').length,
      closed: store.buyerRequests.filter((request) => request.status === 'CLOSED').length,
    },
    // Break down the client pipeline to highlight where leads concentrate across the concierge funnel.
    clientPipeline: {
      total: store.clientProfiles.length,
      stages: store.clientProfiles.reduce(
        (acc, profile) => {
          acc[profile.status] = (acc[profile.status] ?? 0) + 1;
          return acc;
        },
        {
          NEW: 0,
          CONTACTED: 0,
          QUALIFIED: 0,
          PROPOSAL: 0,
          CLOSED: 0,
        } as Record<ClientProfileStatus, number>,
      ),
    },
    // Summarize near-term and recently fulfilled engagements to keep momentum visible to agents.
    engagementPulse: {
      upcoming: store.engagements.filter((engagement) => dayjs(engagement.scheduledFor).isAfter(now)).length,
      completedThisWeek: store.engagements.filter(
        (engagement) =>
          engagement.outcome === 'COMPLETED' &&
          dayjs(engagement.scheduledFor).isAfter(dayjs().subtract(7, 'day')),
      ).length,
    },
    // Roll up campaign activity for leadership to assess go-to-market investment effectiveness.
    campaignOverview: {
      active: store.campaigns.filter((campaign) => campaign.status === 'ACTIVE').length,
      planned: store.campaigns.filter((campaign) => campaign.status === 'PLANNED').length,
      totalBudget: store.campaigns.reduce((sum, campaign) => sum + campaign.budget, 0),
    },
    pricing: {
      minimum: minPrice,
      maximum: maxPrice,
      median: computeMedian(activePrices),
      average: averagePrice,
    },
    expiringLicenses,
    expiredLicenses,
    topDistricts: buildDistrictInsights(activeListings),
    recentListings: [...listings]
      .sort((a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf())
      .slice(0, 6),
    recommendations: recommendListings().slice(0, 6),
  };

  return summary;
};
