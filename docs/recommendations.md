# Recommendation Engine Notes

## Current Approach

The in-memory scoring engine inside `src/services/matchingService.ts` evaluates each listing against a buyer request using:

- **Intent overlap** (purpose + category): up to 50 points.
- **Bedroom alignment**: up to 20 points, with small penalties for mismatches.
- **Budget fit**: up to 20 points rewarding prices inside the desired range.
- **District preference**: 15 points when the listing resides inside a requested district.
- **Verified badge**: 5 points for QC-approved listings.

Matches are materialised via `/api/buyer-requests/:id/matches` and the recommendation endpoints reuse those scores.

The React intelligence console (`client/`) now exposes a "Recommendation spotlight" and a buyer request command centre that call:

- `GET /api/insights/summary` to display global recommendations and pricing context.
- `GET /api/recommendations` for cross-request highlights.
- `POST /api/recommendations/:requestId` to generate tailored suggestions per request.
- `GET /api/buyer-requests/:id/matches` to refresh match lists inline.

This UI ensures product managers can validate scoring weight adjustments without leaving the dev environment.

## Quick Wins

1. **Incorporate recency & engagement** — boost listings with recent activity (fresh leads, chat replies). Persist stats via Prisma once the PostgreSQL datasource is connected.
2. **Add negative scoring for expired licenses or missing verification** to deprioritise risky inventory even if it matches on paper.
3. **Blend polygon search context** — when the user draws a polygon, favour listings whose centroids fall closest to the shape centroid for a more intuitive ranked set.

## Roadmap Enhancements

- **Collaborative filtering**: capture user interactions (favorites, inquiries) and feed them into a lightweight matrix factorisation or embeddings-based recommender.
- **Geo-aware ranking**: adopt Mapbox Isochrone output plus drive-time analytics to ensure recommendations consider commute times, not just distance.
- **Explainability**: enrich the `reason` field with granular factors (e.g., "✅ Budget fit, ✅ Preferred district, ⚠️ 1 extra bedroom").
- **Feedback loop**: allow brokers to thumbs-up/down suggestions and feed responses back into the scoring weights.

## Integration Notes

Once Prisma migrations are executed, swap the in-memory store for repositories backed by PostgreSQL. The service layer signatures already isolate persistence, so the transition is primarily an implementation change:

1. Generate Prisma client (`npx prisma generate`).
2. Replace reads/writes in `store.ts` with Prisma queries and transactions.
3. Introduce background jobs (e.g., using BullMQ or Temporal) to refresh recommendation caches nightly alongside dbt price trend materialisations.
