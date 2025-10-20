import dayjs from 'dayjs';
import { randomUUID } from 'node:crypto';
import store from '../data/store.js';
import {
  AgentEngagement,
  CampaignStatus,
  ClientProfile,
  ClientProfileStatus,
  EngagementOutcome,
  EngagementChannel,
  ListingCategory,
  ListingPurpose,
  MarketingCampaign,
  PlatformLanguage,
} from '../types.js';

/**
 * Surface all client profiles sorted by their latest interaction to prioritize the hottest opportunities.
 */
export const listClientProfiles = (): ClientProfile[] => {
  return [...store.clientProfiles].sort((a, b) => {
    const left = a.lastContactAt ?? a.createdAt;
    const right = b.lastContactAt ?? b.createdAt;
    return dayjs(right).valueOf() - dayjs(left).valueOf();
  });
};

/**
 * Capture a new client persona together with property preferences so agents can respond with tailored stock.
 */
export const createClientProfile = (payload: {
  fullName: string;
  phone: string;
  email?: string;
  preferredLanguage: PlatformLanguage;
  purpose: ListingPurpose;
  category: ListingCategory;
  budgetMin?: number;
  budgetMax?: number;
  preferredDistricts?: string[];
  notes?: string;
}): ClientProfile => {
  const now = dayjs().toISOString();
  const profile: ClientProfile = {
    id: randomUUID(),
    fullName: payload.fullName,
    phone: payload.phone,
    email: payload.email,
    preferredLanguage: payload.preferredLanguage,
    purpose: payload.purpose,
    category: payload.category,
    budgetMin: payload.budgetMin,
    budgetMax: payload.budgetMax,
    preferredDistricts: payload.preferredDistricts ?? [],
    status: 'NEW',
    notes: payload.notes,
    createdAt: now,
  };
  store.clientProfiles.unshift(profile);
  return profile;
};

/**
 * Advance a client through the pipeline while stamping the latest contact moment for auditability.
 */
export const updateClientProfileStatus = (
  id: string,
  status: ClientProfileStatus,
  contactTimestamp?: string,
): ClientProfile => {
  const profile = store.clientProfiles.find((candidate) => candidate.id === id);
  if (!profile) {
    throw Object.assign(new Error('Client profile not found'), { status: 404 });
  }

  profile.status = status;
  profile.lastContactAt = contactTimestamp ?? dayjs().toISOString();
  return profile;
};

/**
 * Return the consolidated engagement timeline ordered by the next commitment so teams stay proactive.
 */
export const listAgentEngagements = (): AgentEngagement[] => {
  return [...store.engagements].sort((a, b) => dayjs(a.scheduledFor).valueOf() - dayjs(b.scheduledFor).valueOf());
};

/**
 * Schedule a fresh engagement and persist it in the shared store to coordinate multi-channel outreach.
 */
export const scheduleAgentEngagement = (payload: {
  clientId: string;
  agentId: string;
  channel: EngagementChannel;
  summary: string;
  scheduledFor: string;
  outcome?: EngagementOutcome;
}): AgentEngagement => {
  const profile = store.clientProfiles.find((candidate) => candidate.id === payload.clientId);
  if (!profile) {
    throw Object.assign(new Error('Client profile not found'), { status: 404 });
  }

  const engagement: AgentEngagement = {
    id: randomUUID(),
    clientId: payload.clientId,
    agentId: payload.agentId,
    channel: payload.channel,
    summary: payload.summary,
    scheduledFor: payload.scheduledFor,
    outcome: payload.outcome ?? 'PENDING',
    createdAt: dayjs().toISOString(),
  };

  store.engagements.push(engagement);
  profile.lastContactAt = engagement.scheduledFor;
  return engagement;
};

/**
 * Collect campaign portfolio metrics so leadership can assess momentum and budget burn-down.
 */
export const listMarketingCampaigns = (): MarketingCampaign[] => {
  return [...store.campaigns].sort((a, b) => dayjs(b.startDate).valueOf() - dayjs(a.startDate).valueOf());
};

/**
 * Create or refresh a marketing campaign entry, supporting rapid iteration on growth experiments.
 */
export const upsertMarketingCampaign = (payload: {
  id?: string;
  name: string;
  channel: MarketingCampaign['channel'];
  status: CampaignStatus;
  objective: string;
  budget: number;
  startDate: string;
  endDate: string;
  leadsGenerated?: number;
}): MarketingCampaign => {
  if (payload.id) {
    const existing = store.campaigns.find((campaign) => campaign.id === payload.id);
    if (!existing) {
      throw Object.assign(new Error('Campaign not found'), { status: 404 });
    }
    existing.name = payload.name;
    existing.channel = payload.channel;
    existing.status = payload.status;
    existing.objective = payload.objective;
    existing.budget = payload.budget;
    existing.startDate = payload.startDate;
    existing.endDate = payload.endDate;
    existing.leadsGenerated = payload.leadsGenerated ?? existing.leadsGenerated;
    return existing;
  }

  const campaign: MarketingCampaign = {
    id: randomUUID(),
    name: payload.name,
    channel: payload.channel,
    status: payload.status,
    objective: payload.objective,
    budget: payload.budget,
    startDate: payload.startDate,
    endDate: payload.endDate,
    leadsGenerated: payload.leadsGenerated ?? 0,
  };
  store.campaigns.push(campaign);
  return campaign;
};
