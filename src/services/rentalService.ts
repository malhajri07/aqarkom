import dayjs from 'dayjs';
import { randomUUID } from 'node:crypto';
import store from '../data/store.js';
import { RentalContract } from '../types.js';

// Policy window sourced from Riyadh rent freeze guidance covering 2025-09-25 to 2030-09-25.
const RIYADH_FREEZE_START = dayjs('2025-09-25');
const RIYADH_FREEZE_END = dayjs('2030-09-25');

/**
 * Register a rental contract while capturing optional Ejar metadata.
 */
export const createRentalContract = (
  payload: Omit<RentalContract, 'id' | 'createdAt' | 'freezeCheck'> & { freezeCheck?: boolean },
): RentalContract => {
  const contract: RentalContract = {
    id: randomUUID(),
    listingId: payload.listingId,
    city: payload.city,
    ejarId: payload.ejarId,
    ejarStatus: payload.ejarStatus,
    startDate: payload.startDate,
    endDate: payload.endDate,
    monthlyRent: payload.monthlyRent,
    freezeCheck: payload.freezeCheck ?? true,
    createdAt: dayjs().toISOString(),
  };

  store.rentalContracts.push(contract);
  return contract;
};

/**
 * Attempt to renew a rental contract and enforce the Riyadh rent freeze where applicable.
 */
export const attemptRenewal = (id: string, proposedRent: number) => {
  const contract = store.rentalContracts.find((c) => c.id === id);
  if (!contract) {
    throw Object.assign(new Error('Rental contract not found'), { status: 404 });
  }

  if (
    contract.freezeCheck &&
    contract.city.toLowerCase() === 'riyadh' &&
    dayjs().isBetween(RIYADH_FREEZE_START, RIYADH_FREEZE_END, 'day', '[]') &&
    proposedRent > contract.monthlyRent
  ) {
    throw Object.assign(new Error('RENT_FREEZE'), { status: 422, code: 'RENT_FREEZE' });
  }

  contract.monthlyRent = proposedRent;
  contract.endDate = dayjs(contract.endDate).add(1, 'year').toISOString();
  return contract;
};
