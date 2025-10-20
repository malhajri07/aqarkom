# Jira-ready Backlog

## EPIC A — Ad License Compliance (REGA)

- **A-1 | BE | Prisma schema for AdLicense & Broker — add models, relations; block listing publish without active license.** SP: 5  
  **AC:** Creating/activating a listing without an active adLicense returns 422 LICENSE_REQUIRED.
- **A-2 | BE | API: Attach & validate ad license — POST /ad-licenses/attach + GET /ad-licenses/{number}/status (mock).** SP: 5  
  **AC:** Attaching sets listing.adLicenseId; status returns ACTIVE|EXPIRED|REVOKED.
- **A-3 | FE | License fields & badges — form inputs, “Ad License #######” chip + “Verify” deep-link.** SP: 3  
  **AC:** Badge renders on cards & detail; Verify opens REGA inquiry page.
- **A-4 | DATA/JOBS | Airflow: expire ads — nightly DAG unpublishes listings with expired license + notifies owner.** SP: 3  
  **AC:** Listings auto-flip to UNPUBLISHED within 24h of expiresAt.

## EPIC B — Search & Map (Map-first + Polygon + Drive-time)

- **B-1 | BE | /search with bbox/polygon & filters — rank, paginate.** SP: 8
- **B-2 | BE | /search/isochrone — proxy Mapbox API; intersect polygon with listings.** SP: 5
- **B-3 | FE | Map UI — clustering, draw polygon, saved searches.** SP: 8
- **B-4 | FE | Drive-time filter — origin picker + minutes chip.** SP: 5

## EPIC C — Verification (“Verified” badge & QC)

- **C-1 | BE | Upload docs & QC endpoints — approve/reject with reason.** SP: 5
- **C-2 | FE | Publisher stepper & Admin queue — status chips.** SP: 5

## EPIC D — Buyer Requests & Matching

- **D-1 | BE | Models & CRUD — BuyerRequest, RequestMatch, notifications.** SP: 8
- **D-2 | FE | Request wizard & Broker Inbox — respond with proposals.** SP: 8

## EPIC E — Messaging (Chat + WhatsApp handoff)

- **E-1 | BE | Chat threads/messages — REST endpoints, attachments (images).** SP: 5
- **E-2 | FE | Chat drawer + WhatsApp deep-link — optional broker opt-in.** SP: 5

## EPIC F — Rentals: Ejar & Riyadh Freeze

- **F-1 | BE | RentalContract model & validation — block Riyadh rent increases on renewal.** SP: 5  
  **AC:** Attempted increase in Riyadh returns 422 RENT_FREEZE with message.
- **F-2 | FE | Ejar awareness — capture ejarId & ejarStatus; explain Ejar.** SP: 3

## EPIC G — Insights & KPIs

- **G-1 | DATA | dbt price trends by district — nightly materialization.** SP: 3
- **G-2 | FE | District insights panel + heatmap — show 6-month median & MoM delta.** SP: 5

_Default Fibonacci scale; tune points per team velocity._
