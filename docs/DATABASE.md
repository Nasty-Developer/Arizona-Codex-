# Arizona database and persistence contract

_Audited 2026-12-29. This is a documentation deliverable; no schema migration occurred._

## Actual currently integrated database

The live API source `functions/arizonaApi.ts` uses the Base44 managed document entity store through `ctx.base44.asServiceRole.entities`. It is **not** Supabase or PostgreSQL. The Next.js route `src/app/api/az/[action]/route.ts` forwards session-bearing JSON requests to that function. Browser clients should never use service-role credentials.

The prior repository report enumerates these entity types:

- Identity: `MarketUser`, `MarketSession`
- Catalogue: `Business`, `BusinessLocation`, `Category`, `Offering`, `Availability`
- Commerce: `Booking`, `Order`, `Transaction`, `LedgerEntry`
- Engagement: `Enquiry`, `Review`, `SavedBusiness`, `Notification`
- Governance: `Dispute`, `AdminAuditLog`, `PlatformSetting`, `RateLimit`

The 2026-12-29 production report documents a 70 entity-read/minute per app ceiling and notes that no relational constraints guarantee booking slot uniqueness under concurrency. Its measurements predate this challenge branch; do not represent them as new load-test results.

## Main relationships

```mermaid
erDiagram
    MarketUser ||--o{ MarketSession : owns
    MarketUser ||--o{ Business : owns
    Business ||--o{ Offering : publishes
    Business ||--o{ Availability : defines
    Business ||--o{ Booking : receives
    Offering ||--o{ Booking : selected_for
    MarketUser ||--o{ Booking : requests
    Business ||--o{ Enquiry : receives
    Business ||--o{ Review : collects
    MarketUser ||--o{ SavedBusiness : saves
    Business ||--o{ SavedBusiness : bookmarked
```

These are application-level relationships, **not enforced SQL foreign keys**. `Booking` references customer, business and optionally offering. Business ownership and customer booking permissions are checked in the backend; UI-only controls are not an authorization boundary.

## Read and write contracts

| User action | API function action | Persistence | Status |
| --- | --- | --- | --- |
| Search listings | `catalog.search` | Base44 catalogue reads, short Next cache | Existing |
| View business | `catalog.business` | Base44 catalogue reads | Existing |
| Sign in | `auth.login` | Base44 session record | Existing |
| Create business | `business.create` | Base44 Business row, pending moderation | Existing |
| Add offering | `business.offering.create` | Base44 Offering row | Verify action name against function before reuse |
| Create booking | `booking.create` | Base44 Booking and sandbox Transaction | Existing |
| View bookings | `booking.list` | Base44, account scoped | Existing |
| Change booking state | `booking.updateStatus` | Base44 Booking, notifications and sandbox ledger | Existing backend; new UI wiring in challenge branch |
| Enquiry / response | `enquiry.create`, `enquiry.respond` | Base44 Enquiry | Existing |
| Saved businesses | `saved.add`, `saved.remove`, `saved.list` | Base44 SavedBusiness | Existing |

## Required security and integrity follow-up

1. Move booking uniqueness to a transactional store with unique constraints, including slot/resource dimensions; read-before-write alone races.
2. Use real email delivery and prevent verification/reset tokens being returned to unauthenticated browser clients.
3. The challenge proxy checks browser Origin and Fetch Metadata and rejects cross-site requests. Still consider CSRF tokens, Origin-less request restrictions and direct Base44 endpoint protection before real launch.
4. Define pagination, audit trails, encrypted backup/restore and retention before accepting real customer data.
5. For Supabase + Firebase migration, validate Firebase-issued JWTs on the server, map UIDs to user/role records, design Postgres RLS, and test staging migration and rollback. **Not done here**.
6. Never expose Supabase `service_role`, Firebase Admin credentials, session hashes, or user PII in NEXT_PUBLIC variables or evidence exports.

## Current environment and setup

The Next.js app builds without required environment variables because API transport defaults to the existing Base44 function URL. `ARIZONA_API_URL` may override that URL in the **server-only** Vercel environment when a new backend has been provisioned and audited. The existing `.env.example` includes **future** Firebase/Supabase key names; these are not configured integrations. Avoid setting placeholder values as if they were real services.

The local `scripts/api-e2e.mjs` and `scripts/web-e2e.mjs` modify remote state (users, bookings, approvals) and assume seeded administration. Use only an isolated environment with explicit authorization, never the public production database.
