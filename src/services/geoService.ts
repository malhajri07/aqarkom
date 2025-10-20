import { IsochroneRequest, Listing } from '../types.js';
import store from '../data/store.js';

/**
 * Compute the distance between two coordinates using the Haversine formula to approximate earth curvature.
 */
const haversineDistanceKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const c = sinLat * sinLat + sinLng * sinLng * Math.cos(lat1) * Math.cos(lat2);
  const d = 2 * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
  return R * d;
};

/**
 * Build a simplified isochrone polygon and identify listings that can be reached within the requested drive time.
 */
export const getListingsWithinIsochrone = (payload: IsochroneRequest): { polygon: unknown; listingIds: string[] } => {
  const speedKmPerMin = payload.profile === 'walking' ? 0.07 : payload.profile === 'cycling' ? 0.25 : 0.8;
  const radiusKm = speedKmPerMin * payload.minutes;
  const listingIds = store.listings
    .filter((listing) => haversineDistanceKm(payload.origin, listing) <= radiusKm)
    .map((listing) => listing.id);

  const polygon = {
    type: 'Polygon',
    coordinates: [
      [
        [payload.origin.lng, payload.origin.lat + radiusKm / 110],
        [payload.origin.lng + radiusKm / 110, payload.origin.lat],
        [payload.origin.lng, payload.origin.lat - radiusKm / 110],
        [payload.origin.lng - radiusKm / 110, payload.origin.lat],
        [payload.origin.lng, payload.origin.lat + radiusKm / 110],
      ],
    ],
  };

  return { polygon, listingIds };
};

/**
 * Filter listings by either bounding box or polygon coordinates to replicate the CRM's spatial search behaviour.
 */
export const getListingsByBboxOrPolygon = (params: {
  bbox?: string;
  polygon?: string;
}): Listing[] => {
  if (params.bbox) {
    const [minLng, minLat, maxLng, maxLat] = params.bbox.split(',').map(Number);
    return store.listings.filter((listing) =>
      listing.lng >= minLng &&
      listing.lng <= maxLng &&
      listing.lat >= minLat &&
      listing.lat <= maxLat,
    );
  }

  if (params.polygon) {
    try {
      const polygon = JSON.parse(decodeURIComponent(params.polygon));
      if (!Array.isArray(polygon.coordinates?.[0])) return [];
      // Simple winding algorithm using bounding box of polygon
      const coordinates: [number, number][] = polygon.coordinates[0];
      const lats = coordinates.map((coord) => coord[1]);
      const lngs = coordinates.map((coord) => coord[0]);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);
      return store.listings.filter(
        (listing) => listing.lat >= minLat && listing.lat <= maxLat && listing.lng >= minLng && listing.lng <= maxLng,
      );
    } catch (error) {
      return [];
    }
  }

  return [];
};
