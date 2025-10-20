/**
 * Domain type definitions shared across services and routes, aligned with the original CRM data model.
 */
export type ListingPurpose = 'SALE' | 'RENT';
export type ListingCategory =
  | 'APARTMENT'
  | 'VILLA'
  | 'LAND'
  | 'OFFICE'
  | 'RETAIL'
  | 'WAREHOUSE'
  | 'FARM'
  | 'CHALET'
  | 'OTHER';

export type ListingStatus = 'DRAFT' | 'ACTIVE' | 'UNPUBLISHED';
export type LicenseStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED';
export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type BuyerRequestStatus = 'OPEN' | 'MATCHED' | 'CLOSED';
export type ClientProfileStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'CLOSED';
export type EngagementChannel = 'CALL' | 'WHATSAPP' | 'MEETING' | 'EMAIL';
export type EngagementOutcome = 'PENDING' | 'COMPLETED';
export type CampaignChannel = 'SMS' | 'WHATSAPP' | 'SOCIAL' | 'EMAIL';
export type CampaignStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED';
export type PlatformLanguage = 'ar' | 'en';
export type ChatThreadParticipant = 'BUYER' | 'BROKER';
export type RentalEjarStatus = 'PENDING' | 'REGISTERED';

export interface Listing {
  id: string;
  ownerId: string;
  purpose: ListingPurpose;
  category: ListingCategory;
  price: number;
  beds?: number;
  baths?: number;
  areaSqm?: number;
  lat: number;
  lng: number;
  districtId?: string;
  languageCode: string;
  adLicenseId?: string;
  verifiedAt?: string;
  media?: unknown;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdLicense {
  id: string;
  number: string;
  holderName: string;
  issuer: string;
  issuedAt: string;
  expiresAt: string;
  status: LicenseStatus;
  listingId?: string;
  brokerId?: string;
}

export interface VerificationDocument {
  id: string;
  listingId: string;
  kind: 'TITLE_DEED' | 'AUTHORIZATION' | 'LOCATION_PROOF' | 'OTHER';
  url: string;
  status: VerificationStatus;
  notes?: string;
  createdAt: string;
}

export interface BuyerRequest {
  id: string;
  userId: string;
  purpose: ListingPurpose;
  category: ListingCategory;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  districts: string[];
  notes?: string;
  status: BuyerRequestStatus;
  createdAt: string;
}

/**
 * Lead intake record capturing the buyer or tenant persona alongside contact preferences.
 */
export interface ClientProfile {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  preferredLanguage: PlatformLanguage;
  purpose: ListingPurpose;
  category: ListingCategory;
  budgetMin?: number;
  budgetMax?: number;
  preferredDistricts: string[];
  status: ClientProfileStatus;
  notes?: string;
  createdAt: string;
  lastContactAt?: string;
}

/**
 * Structured touch point logged by the agent to coordinate follow-ups across communication channels.
 */
export interface AgentEngagement {
  id: string;
  clientId: string;
  agentId: string;
  channel: EngagementChannel;
  summary: string;
  scheduledFor: string;
  outcome: EngagementOutcome;
  createdAt: string;
}

/**
 * Lightweight marketing campaign entity that quantifies budget allocation and lead generation.
 */
export interface MarketingCampaign {
  id: string;
  name: string;
  channel: CampaignChannel;
  status: CampaignStatus;
  objective: string;
  budget: number;
  startDate: string;
  endDate: string;
  leadsGenerated: number;
}

export interface RequestMatch {
  id: string;
  requestId: string;
  listingId?: string;
  brokerUserId?: string;
  score: number;
  createdAt: string;
  message?: string;
}

export interface ChatThread {
  id: string;
  listingId: string;
  buyerId: string;
  brokerId: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  text?: string;
  mediaUrl?: string;
  createdAt: string;
}

export interface RentalContract {
  id: string;
  listingId: string;
  city: string;
  ejarId?: string;
  ejarStatus?: RentalEjarStatus;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  freezeCheck: boolean;
  createdAt: string;
}

export interface Recommendation {
  listingId: string;
  score: number;
  reason: string;
}

export interface IsochroneRequest {
  origin: { lat: number; lng: number };
  minutes: number;
  profile?: 'driving' | 'walking' | 'cycling';
}

export interface LicenseAlert {
  id: string;
  number: string;
  holderName: string;
  status: LicenseStatus;
  expiresAt: string;
  listingId?: string;
  daysUntilExpiry: number;
}

export interface DistrictInsight {
  districtId: string;
  activeListings: number;
  averagePrice?: number | null;
}

export interface MarketplaceSummary {
  totals: {
    allListings: number;
    activeListings: number;
    draftListings: number;
    unpublishedListings: number;
    verifiedListings: number;
  };
  buyerRequests: {
    open: number;
    matched: number;
    closed: number;
  };
  clientPipeline: {
    total: number;
    stages: Record<ClientProfileStatus, number>;
  };
  engagementPulse: {
    upcoming: number;
    completedThisWeek: number;
  };
  campaignOverview: {
    active: number;
    planned: number;
    totalBudget: number;
  };
  pricing: {
    minimum?: number | null;
    maximum?: number | null;
    median?: number | null;
    average?: number | null;
  };
  expiringLicenses: LicenseAlert[];
  expiredLicenses: LicenseAlert[];
  topDistricts: DistrictInsight[];
  recentListings: Listing[];
  recommendations: Recommendation[];
}
