# Aqarkom Platform Blueprint

This repository now combines the original delivery roadmap with a runnable API prototype that mirrors the upstream Real Estate CRM application, introduces recommendation-driven workflows for KSA brokers, and ships a React intelligence console for monitoring compliance and demand.

## Highlights

- **Express + TypeScript API** under `src/` covering listings, ad licenses, verification, buyer requests, rental contracts, and recommendation surfaces.
- **Recommendation service** that scores listings against buyer requirements and exposes `/api/recommendations` plus `/api/recommendations/:requestId`.
- **Aqarkom intelligence console (`client/`)** built with Vite + React to visualise listings, compliance watchlists, district insights, and buyer-request recommendations in real time.
- **Ad license guardrails** that block activation of listings without an active REGA license and auto-unpublish listings if the attached license expires.
- **Drive-time & polygon search helpers** to simulate Mapbox isochrones and map filtering without external dependencies.
- **Riyadh rent-freeze enforcement** protecting renewals between 2025-09-25 and 2030-09-25.
- Existing backlog, OpenAPI contract, Prisma schema, Airflow DAG, and dbt model remain intact for roadmap alignment.

## Project Structure

```
├── README.md
├── package.json
├── tsconfig.json
├── client/
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── App.tsx
│       ├── components/
│       └── api.ts
├── src/
│   ├── data/
│   │   └── store.ts
│   ├── routes/
│   │   └── index.ts
│   ├── services/
│   │   ├── buyerRequestService.ts
│   │   ├── geoService.ts
│   │   ├── listingService.ts
│   │   ├── matchingService.ts
│   │   └── rentalService.ts
│   ├── types.ts
│   └── server.ts
├── docs/
│   ├── backlog.md
│   └── recommendations.md
├── openapi.yml
├── prisma/
│   └── schema.prisma
├── airflow/
│   └── dags/
│       └── expire_ads_when_license_expires.py
└── dbt/
    └── models/
        └── marts/
            └── price_trends_by_district.sql
```

## Running the API Locally

> **Note:** npm packages cannot be installed in this execution environment because outbound access to the npm registry is blocked (HTTP 403). When running on your workstation, installation will succeed normally.

1. Ensure Node.js 18+ and npm 9+ are available.
2. Install dependencies and build TypeScript output:
   ```bash
   npm install
   npm run build
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:4000/api/health` for a quick health check.

### Key Endpoints

| Endpoint | Purpose |
| -------- | ------- |
| `GET /api/listings` | Filter listings by purpose, category, price range, bedrooms, or districts. |
| `POST /api/listings` | Create a listing; activation is blocked if the ad license is missing or expired. |
| `PATCH /api/listings/:id/status` | Transition listing status while enforcing license compliance. |
| `POST /api/ad-licenses/attach` | Attach and validate a REGA ad license to a listing. |
| `GET /api/ad-licenses` | List known REGA licenses with expiry metadata. |
| `GET /api/ad-licenses/:number/status` | Retrieve mock REGA status (ACTIVE, EXPIRED, REVOKED). |
| `POST /api/search/isochrone` | Simulate drive-time polygons and return matching listing IDs. |
| `POST /api/listings/:id/verification-docs` | Upload verification documents for QC review. |
| `POST /api/listings/:id/verify` | Approve or reject verification, toggling verified badges and status. |
| `POST /api/buyer-requests` | Register buyer demand for automated matching. |
| `GET /api/buyer-requests/:id/matches` | Generate match scores for a buyer request. |
| `GET /api/insights/summary` | Marketplace snapshot: totals, pricing, top districts, recommendation highlights. |
| `GET /api/recommendations` | Surface the top recommendations across open buyer requests. |
| `POST /api/recommendations/:requestId` | Generate tailored recommendations for a specific buyer request. |
| `POST /api/rental-contracts/:id/renewals` | Attempt a rental renewal while honoring Riyadh rent freeze limits. |

## Running the Web Console

1. Install dependencies at the repository root: `npm install`.
2. Install web dependencies: `npm --prefix client install`.
3. Start the API and the UI in separate terminals:
   ```bash
   npm run server:dev
   npm run web:dev
   ```
   The console reads from `VITE_API_BASE_URL` (defaults to `http://localhost:4000/api`).

The console surfaces:

- Filterable listing grid with REGA license/verification badges.
- Compliance watchlists for expiring and expired licenses.
- District-level KPIs sourced from the API summary endpoint.
- Buyer request command centre with match refresh + tailored recommendations.

## Preparing to Push to GitHub

The execution environment used to prepare this repository blocks outbound
connections to GitHub. To push the code once you have it locally:

1. Clone your fork (or the target repository) to your workstation.
2. Copy or apply this working tree on top of the freshly cloned repository.
3. Ensure the default branch is checked out (e.g. `git checkout main`).
4. Stage and commit the imported files:
   ```bash
   git add .
   git commit -m "Import Aqarkom CRM blueprint"
   ```
5. Point the repository at GitHub and push:
   ```bash
   git remote add origin git@github.com:<your-org>/aqarkom.git
   git push -u origin main
   ```

This workflow mirrors how the scaffold was produced here while giving you
full control once you move to an environment with outbound network access.

## Recommendation Model Overview

See [`docs/recommendations.md`](docs/recommendations.md) for a breakdown of the scoring rubric, roadmap suggestions, and how to evolve this in-memory engine to a production-grade pipeline (Prisma/Postgres + analytics feedback loops).

## Compliance & Product Context

- **Ad Licenses (REGA):** Advertised properties must show the license holder name and number. Publishing is blocked until a valid license is attached. Nightly jobs unpublish expired listings.
- **Search:** Supports bbox, polygon, and drive-time (isochrone) based search experiences backed by Mapbox. Listings are ranked and paginated for map-first UX.
- **Verification:** Listings ingest supporting documentation for QC. Admins approve or reject with reasons, gating verified badges.
- **Buyer Requests & Matching:** Brokers respond to buyer requests. Matching scores highlight best-fit proposals, enabling proactive recommendations.
- **Messaging:** Real-time chat threads and messages support negotiation. Optional WhatsApp hand-off when brokers opt-in.
- **Rentals:** Ejar integration captures contract IDs/status. Riyadh rent freeze prevents rent increases for renewals during the freeze window.
- **Insights:** dbt models aggregate district-level KPIs (median price, MoM delta, DOM) for analytics surfaces.

## Sources & References

- Real Estate Authority (REGA) — Advertising license requirements & inquiry services.
- Mapbox — Isochrone API documentation & tooling.
- Eversheds Sutherland, Reuters, Financial Times — Riyadh rent freeze legal coverage.
- Prisma — Postgres extensions & PostGIS guidance.
