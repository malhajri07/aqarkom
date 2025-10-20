import {
  AdLicense,
  AgentEngagement,
  BuyerRequest,
  ClientProfile,
  Listing,
  ListingFilters,
  MarketplaceSummary,
  MarketingCampaign,
  Recommendation,
  RequestMatch,
} from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request to ${path} failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

const toQuery = (filters: ListingFilters): string => {
  const params = new URLSearchParams();
  if (filters.purpose && filters.purpose !== 'ANY') params.set('purpose', filters.purpose);
  if (filters.category && filters.category !== 'ANY') params.set('category', filters.category);
  if (typeof filters.minPrice === 'number') params.set('minPrice', String(filters.minPrice));
  if (typeof filters.maxPrice === 'number') params.set('maxPrice', String(filters.maxPrice));
  if (typeof filters.beds === 'number') params.set('beds', String(filters.beds));
  if (filters.districts && filters.districts.length > 0) params.set('districts', filters.districts.join(','));
  if (filters.status) params.set('status', filters.status);
  const query = params.toString();
  return query ? `?${query}` : '';
};

export const fetchListings = async (filters: ListingFilters): Promise<Listing[]> => {
  const response = await request<{ data: Listing[] }>(`/listings${toQuery(filters)}`);
  return response.data;
};

export const fetchMarketplaceSummary = async (): Promise<MarketplaceSummary> => {
  return request<MarketplaceSummary>('/insights/summary');
};

export const fetchBuyerRequests = async (): Promise<BuyerRequest[]> => {
  const response = await request<{ data: BuyerRequest[] }>('/buyer-requests');
  return response.data;
};

// Retrieve the latest client profiles so the agent workspace mirrors pipeline reality.
export const fetchClientProfiles = async (): Promise<ClientProfile[]> => {
  const response = await request<{ data: ClientProfile[] }>('/client-profiles');
  return response.data;
};

// Submit a new client brief gathered through the intake form.
export const createClientProfile = async (
  payload: Omit<ClientProfile, 'id' | 'status' | 'createdAt' | 'lastContactAt'> & { preferredDistricts?: string[] },
): Promise<ClientProfile> => {
  return request<ClientProfile>('/client-profiles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const updateClientProfileStatus = async (
  id: string,
  status: ClientProfile['status'],
  contactedAt?: string,
): Promise<ClientProfile> => {
  return request<ClientProfile>(`/client-profiles/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, contactedAt }),
  });
};

export const fetchRecommendations = async (): Promise<Recommendation[]> => {
  const response = await request<{ data: Recommendation[] }>('/recommendations');
  return response.data;
};

// Pull the engagement calendar to render the outreach timeline widget.
export const fetchAgentEngagements = async (): Promise<AgentEngagement[]> => {
  const response = await request<{ data: AgentEngagement[] }>('/agent-engagements');
  return response.data;
};

// Schedule a fresh engagement while keeping parity with the backend contract.
export const scheduleAgentEngagement = async (
  payload: Omit<AgentEngagement, 'id' | 'createdAt'>,
): Promise<AgentEngagement> => {
  return request<AgentEngagement>('/agent-engagements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const fetchAdLicenses = async (): Promise<AdLicense[]> => {
  const response = await request<{ data: AdLicense[] }>('/ad-licenses');
  return response.data;
};

// Enumerate marketing campaigns feeding the growth analytics section.
export const fetchCampaigns = async (): Promise<MarketingCampaign[]> => {
  const response = await request<{ data: MarketingCampaign[] }>('/campaigns');
  return response.data;
};

export const fetchMatchesForRequest = async (requestId: string): Promise<RequestMatch[]> => {
  const response = await request<{ data: RequestMatch[] }>(`/buyer-requests/${requestId}/matches`);
  return response.data;
};

export const requestRecommendationsForRequest = async (requestId: string): Promise<Recommendation[]> => {
  const response = await request<{ data: Recommendation[] }>(`/recommendations/${requestId}`, {
    method: 'POST',
  });
  return response.data;
};
