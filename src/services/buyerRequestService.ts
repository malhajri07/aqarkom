import dayjs from 'dayjs';
import { randomUUID } from 'node:crypto';
import store from '../data/store.js';
import { BuyerRequest } from '../types.js';

/**
 * Return all buyer requests in the order they were captured for simple queue visualisations.
 */
export const listBuyerRequests = () => store.buyerRequests;

/**
 * Retrieve a single buyer request so downstream flows can inspect the client's criteria.
 */
export const getBuyerRequest = (id: string) => store.buyerRequests.find((request) => request.id === id);

/**
 * Create a buyer request, defaulting lifecycle state and timestamps to mirror the CRM persistence layer.
 */
export const createBuyerRequest = (payload: Omit<BuyerRequest, 'id' | 'status' | 'createdAt'> & { status?: BuyerRequest['status'] }) => {
  const request: BuyerRequest = {
    id: randomUUID(),
    userId: payload.userId,
    purpose: payload.purpose,
    category: payload.category,
    minPrice: payload.minPrice,
    maxPrice: payload.maxPrice,
    beds: payload.beds,
    districts: payload.districts,
    notes: payload.notes,
    status: payload.status ?? 'OPEN',
    createdAt: dayjs().toISOString(),
  };

  store.buyerRequests.unshift(request);
  return request;
};
