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
export type BuyerRequestStatus = 'OPEN' | 'MATCHED' | 'CLOSED';
export type ClientProfileStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'CLOSED';
export type EngagementChannel = 'CALL' | 'WHATSAPP' | 'MEETING' | 'EMAIL';
export type EngagementOutcome = 'PENDING' | 'COMPLETED';
export type CampaignStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED';
export type CampaignChannel = 'SMS' | 'WHATSAPP' | 'SOCIAL' | 'EMAIL';
export type PlatformLanguage = 'ar' | 'en';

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
 * Lead intake view model combining persona data and property preferences for the UI.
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
 * Engagement entry exposed to the UI timeline so agents can manage their follow-ups.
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
 * Marketing campaign model summarizing go-to-market initiatives for reporting widgets.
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
  score: number;
  createdAt: string;
  message?: string;
}

export interface Recommendation {
  listingId: string;
  score: number;
  reason: string;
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

export interface ListingFilters {
  purpose?: ListingPurpose | 'ANY';
  category?: ListingCategory | 'ANY';
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  districts?: string[];
  status?: ListingStatus;
}
