import dayjs from 'dayjs';
import { randomUUID } from 'node:crypto';
import {
  AdLicense,
  AgentEngagement,
  BuyerRequest,
  ChatMessage,
  ChatThread,
  ClientProfile,
  Listing,
  MarketingCampaign,
  RentalContract,
  RequestMatch,
  VerificationDocument,
} from '../types.js';

/**
 * Contract describing the in-memory persistence layer that stands in for Prisma/Postgres during prototyping.
 */
interface InMemoryStore {
  listings: Listing[];
  adLicenses: AdLicense[];
  verificationDocs: VerificationDocument[];
  buyerRequests: BuyerRequest[];
  matches: RequestMatch[];
  chatThreads: ChatThread[];
  chatMessages: ChatMessage[];
  rentalContracts: RentalContract[];
  clientProfiles: ClientProfile[];
  engagements: AgentEngagement[];
  campaigns: MarketingCampaign[];
}

// Helper that returns an ISO timestamp to keep seeded data fresh on every reset.
const now = () => dayjs().toISOString();

/**
 * Seed deterministic demo data so both API and UI have meaningful fixtures immediately after boot.
 */
const seedStore = (): InMemoryStore => {
  const licenseId = randomUUID();
  const listingId = randomUUID();
  const clientId = randomUUID();
  const agentId = 'agent-001';
  return {
    listings: [
      {
        id: listingId,
        ownerId: 'owner-001',
        purpose: 'SALE',
        category: 'APARTMENT',
        price: 950000,
        beds: 3,
        baths: 3,
        areaSqm: 140,
        lat: 24.7136,
        lng: 46.6753,
        districtId: 'riyadh-olaya',
        languageCode: 'ar',
        adLicenseId: licenseId,
        verifiedAt: now(),
        media: {
          cover: 'https://images.example.com/listings/riyadh-olaya-apt.jpg',
        },
        status: 'ACTIVE',
        createdAt: dayjs().subtract(10, 'day').toISOString(),
        updatedAt: now(),
      },
      {
        id: randomUUID(),
        ownerId: 'owner-002',
        purpose: 'RENT',
        category: 'VILLA',
        price: 280000,
        beds: 5,
        baths: 4,
        areaSqm: 380,
        lat: 21.4858,
        lng: 39.1925,
        districtId: 'jeddah-alshati',
        languageCode: 'ar',
        status: 'ACTIVE',
        createdAt: dayjs().subtract(3, 'day').toISOString(),
        updatedAt: now(),
      },
    ],
    adLicenses: [
      {
        id: licenseId,
        number: 'AD-8793216',
        holderName: 'Aqarkom Brokerage',
        issuer: 'REGA',
        issuedAt: dayjs().subtract(45, 'day').toISOString(),
        expiresAt: dayjs().add(320, 'day').toISOString(),
        status: 'ACTIVE',
        listingId,
      },
      {
        id: randomUUID(),
        number: 'AD-9900123',
        holderName: 'Future Homes',
        issuer: 'REGA',
        issuedAt: dayjs().subtract(400, 'day').toISOString(),
        expiresAt: dayjs().subtract(30, 'day').toISOString(),
        status: 'EXPIRED',
      },
    ],
    verificationDocs: [],
    buyerRequests: [
      {
        id: randomUUID(),
        userId: 'buyer-001',
        purpose: 'SALE',
        category: 'APARTMENT',
        minPrice: 800000,
        maxPrice: 1100000,
        beds: 3,
        districts: ['riyadh-olaya', 'riyadh-sulaimaniyah'],
        status: 'OPEN',
        notes: 'Looking for a modern apartment near metro',
        createdAt: now(),
      },
    ],
    matches: [],
    chatThreads: [],
    chatMessages: [],
    rentalContracts: [
      {
        id: randomUUID(),
        listingId,
        city: 'Riyadh',
        ejarId: 'EJ-555123',
        ejarStatus: 'REGISTERED',
        startDate: dayjs().subtract(6, 'month').toISOString(),
        endDate: dayjs().add(6, 'month').toISOString(),
        monthlyRent: 16000,
        freezeCheck: true,
        createdAt: now(),
      },
    ],
    clientProfiles: [
      {
        id: clientId,
        fullName: 'Hessa Al-Qahtani',
        phone: '+966500000000',
        email: 'hessa@example.com',
        preferredLanguage: 'ar',
        purpose: 'SALE',
        category: 'VILLA',
        budgetMin: 2500000,
        budgetMax: 3200000,
        preferredDistricts: ['riyadh-alnakheel', 'riyadh-almalqa'],
        status: 'CONTACTED',
        notes: 'Prefers gated community with nearby international schools.',
        createdAt: dayjs().subtract(2, 'day').toISOString(),
        lastContactAt: dayjs().subtract(1, 'day').toISOString(),
      },
      {
        id: randomUUID(),
        fullName: 'Omar Al-Mutairi',
        phone: '+966511234567',
        preferredLanguage: 'en',
        purpose: 'RENT',
        category: 'APARTMENT',
        budgetMin: 120000,
        budgetMax: 160000,
        preferredDistricts: ['jeddah-alshati'],
        status: 'NEW',
        notes: 'Relocating within 60 days, requires furnished unit.',
        createdAt: dayjs().subtract(6, 'hour').toISOString(),
      },
    ],
    engagements: [
      {
        id: randomUUID(),
        clientId,
        agentId,
        channel: 'WHATSAPP',
        summary: 'Shared curated villa shortlist and scheduled weekend viewings.',
        scheduledFor: dayjs().add(2, 'day').hour(17).minute(0).toISOString(),
        outcome: 'PENDING',
        createdAt: now(),
      },
      {
        id: randomUUID(),
        clientId,
        agentId,
        channel: 'CALL',
        summary: 'Follow-up call confirming financing readiness and timeline.',
        scheduledFor: dayjs().subtract(1, 'day').toISOString(),
        outcome: 'COMPLETED',
        createdAt: dayjs().subtract(2, 'day').toISOString(),
      },
    ],
    campaigns: [
      {
        id: randomUUID(),
        name: 'Riyadh Luxury Villas Ramadan Push',
        channel: 'SOCIAL',
        status: 'ACTIVE',
        objective: 'Generate 15 qualified villa leads before Eid.',
        budget: 18000,
        startDate: dayjs().subtract(7, 'day').toISOString(),
        endDate: dayjs().add(14, 'day').toISOString(),
        leadsGenerated: 6,
      },
      {
        id: randomUUID(),
        name: 'Jeddah Waterfront Corporate Rentals',
        channel: 'EMAIL',
        status: 'PLANNED',
        objective: 'Capture relocation briefs from HR managers.',
        budget: 8000,
        startDate: dayjs().add(5, 'day').toISOString(),
        endDate: dayjs().add(25, 'day').toISOString(),
        leadsGenerated: 0,
      },
    ],
  };
};

// Singleton store instance that mimics the original CRM's repository layer in memory.
const store: InMemoryStore = seedStore();

/**
 * Reset the singleton store back to its seeded state, used heavily in automated tests.
 */
export const resetStore = () => {
  const seeded = seedStore();
  store.listings = seeded.listings;
  store.adLicenses = seeded.adLicenses;
  store.verificationDocs = seeded.verificationDocs;
  store.buyerRequests = seeded.buyerRequests;
  store.matches = seeded.matches;
  store.chatThreads = seeded.chatThreads;
  store.chatMessages = seeded.chatMessages;
  store.rentalContracts = seeded.rentalContracts;
  store.clientProfiles = seeded.clientProfiles;
  store.engagements = seeded.engagements;
  store.campaigns = seeded.campaigns;
};

export default store;
