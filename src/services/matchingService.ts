import dayjs from 'dayjs';
import { randomUUID } from 'node:crypto';
import store from '../data/store.js';
import {
  BuyerRequest,
  Listing,
  Recommendation,
  RequestMatch,
} from '../types.js';
import { listListings } from './listingService.js';

export interface ScoredListing {
  listing: Listing;
  score: number;
  reason: string;
}

/**
 * Score a listing against a buyer request using weighted heuristics inspired by the CRM recommendation engine.
 */
export const calculateMatchScore = (request: BuyerRequest, listing: Listing): number => {
  let score = 0;
  if (request.purpose === listing.purpose) score += 30;
  if (request.category === listing.category) score += 20;
  if (typeof request.beds === 'number' && typeof listing.beds === 'number') {
    const diff = Math.abs(request.beds - listing.beds);
    score += Math.max(0, 20 - diff * 5);
  }
  if (request.minPrice && listing.price >= request.minPrice) score += 10;
  if (request.maxPrice && listing.price <= request.maxPrice) score += 10;
  if (request.districts.includes(listing.districtId ?? '')) score += 15;
  if (listing.verifiedAt) score += 5;
  return Math.min(score, 100);
};

/**
 * Construct a human-readable justification that explains why a listing scored well for the buyer.
 */
const buildReason = (request: BuyerRequest, listing: Listing, score: number): string => {
  const traits: string[] = [];
  if (request.districts.includes(listing.districtId ?? '')) {
    traits.push('preferred district');
  }
  if (typeof request.beds === 'number' && typeof listing.beds === 'number') {
    traits.push(`${listing.beds} bedrooms`);
  }
  if (listing.verifiedAt) {
    traits.push('verified listing');
  }
  if (listing.adLicenseId) {
    traits.push('REGA licensed');
  }
  if (traits.length === 0) {
    traits.push('within price guidance');
  }
  return `Score ${Math.round(score)} · ${traits.join(' · ')}`;
};

/**
 * Evaluate a buyer request against active listings and return scored candidates sorted by relevance.
 */
const evaluateRequest = (request: BuyerRequest): ScoredListing[] => {
  const candidates = listListings({
    purpose: request.purpose,
    category: request.category,
    minPrice: request.minPrice,
    maxPrice: request.maxPrice,
    beds: request.beds,
    districts: request.districts,
    status: 'ACTIVE',
  });

  return candidates
    .map<ScoredListing | null>((listing) => {
      const score = calculateMatchScore(request, listing);
      if (score <= 0) return null;
      return {
        listing,
        score,
        reason: buildReason(request, listing, score),
      };
    })
    .filter((value): value is ScoredListing => Boolean(value))
    .sort((a, b) => b.score - a.score);
};

/**
 * Fetch the highest scoring listings for a request without mutating state, supporting read-only scenarios.
 */
export const getTopMatchesForRequest = (requestId: string, limit = 5): ScoredListing[] => {
  const request = store.buyerRequests.find((r) => r.id === requestId);
  if (!request) {
    return [];
  }

  return evaluateRequest(request).slice(0, limit);
};

/**
 * Materialize match records for a buyer request and persist them to the in-memory store.
 */
export const generateMatchesForRequest = (requestId: string): RequestMatch[] => {
  const request = store.buyerRequests.find((r) => r.id === requestId);
  if (!request) {
    throw Object.assign(new Error('Buyer request not found'), { status: 404 });
  }

  const scoredListings = evaluateRequest(request);
  const timestamp = dayjs().toISOString();
  const matches = scoredListings.map<RequestMatch>((candidate) => ({
    id: randomUUID(),
    requestId: request.id,
    listingId: candidate.listing.id,
    score: candidate.score,
    createdAt: timestamp,
    message: candidate.reason,
  }));

  store.matches = store.matches.filter((match) => match.requestId !== request.id);
  store.matches.push(...matches);
  if (matches.length > 0) {
    request.status = 'MATCHED';
  }
  return matches;
};

/**
 * Allow brokers to update a match with a tailored response or associated listing.
 */
export const respondToMatch = (matchId: string, payload: { message?: string; listingId?: string }): RequestMatch => {
  const match = store.matches.find((m) => m.id === matchId);
  if (!match) {
    throw Object.assign(new Error('Match not found'), { status: 404 });
  }

  if (payload.listingId) {
    match.listingId = payload.listingId;
  }
  if (payload.message) {
    match.message = payload.message;
  }
  return match;
};

/**
 * Aggregate the top recommendations across open buyer requests for the intelligence console feed.
 */
export const recommendListings = (): Recommendation[] => {
  const requests = store.buyerRequests.filter((r) => r.status !== 'CLOSED');
  const recommendations = new Map<string, Recommendation>();

  for (const request of requests) {
    const candidates = evaluateRequest(request).slice(0, 3);
    for (const candidate of candidates) {
      const key = `${candidate.listing.id}:${request.id}`;
      if (recommendations.has(key)) continue;
      recommendations.set(key, {
        listingId: candidate.listing.id,
        score: candidate.score,
        reason: candidate.reason,
      });
    }
  }

  return Array.from(recommendations.values()).sort((a, b) => b.score - a.score);
};
