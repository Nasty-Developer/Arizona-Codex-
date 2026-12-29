# Arizona architecture — audited baseline (2026-12-29)

This document is based on source reads of commit `2f7a5bf60e286932c9b62dd49a3f3d6f92d1a283` and repository reports; runtime details not directly reproduced are labeled as prior reports.

```mermaid
flowchart TD
    U[Browser: customers / owners / admins] --> N[Next.js 16 App Router on Vercel]
    N --> Pages[SSR catalogue pages and React UI]
    N --> Proxy[POST /api/az/action]
    Pages --> Cache[Next public catalogue cache: 30-60 s]
    Cache --> Client[Server-side API client]
    Proxy --> Client
    Client --> Api[Base44 Deno arizonaApi function]
    Api --> RBAC[Session, input validation and roles]
    RBAC --> Data[(Base44 managed document entities)]
    N -. migration requires approval .-> Future[(Optional Supabase Postgres)]
    N -. migration requires approval .-> Firebase[Optional Firebase Authentication]
```

## Existing code boundaries
- `src/app`: 33-ish routes (number in older QA report; recheck current build).
- `src/components`: preserved design system and marketplace flows.
- `src/lib/data/catalog.ts`: public category, featured, search, detail API adapters and caching.
- `src/lib/api/types.ts`: server transport and API contracts.
- `src/app/api/az/[action]/route.ts`: browser-facing session cookie proxy.
- `functions/arizonaApi.ts`: Base44 function implementation, business rules and data operations.
- `src/lib/fixtures` and `src/lib/store/demo-store.tsx`: retained legacy/demo modules. Their presence does not mean the entire live catalogue is synthetic.

## Current behaviour and limits
The existing `docs/production-report.md` describes accounts, catalogue search, approval, booking, inquiries, reviews, and notifications as implemented and previously exercised via 71 API assertions and 30 web checks. These were **historical assertions**, not newly rerun for this challenge. Existing payments are sandbox-only. Product checkout, email delivery, image uploads and several UX routes are incomplete.

The existing backend uses Base44 managed storage (not Supabase). Its documented 70 entity reads/min/app quota is a major scaling constraint. Existing auth is first-party, not Firebase. Do not store unverified emails or expose verification/reset tokens to real users. Existing reports note those tokens are directly returned by the API; this is not production-ready authentication.

## Trust boundaries
- Browser must never receive server-side service-role credentials or raw session cookies via JSON.
- Session cookie must be HttpOnly, Secure in production, SameSite=Lax. Only server can forward it upstream.
- Action name must be derived from the route, not an overriding payload field.
- Base44 backend must enforce authentication/authorization on every write and private read.
- Public cache only; per-user responses must use no-store.
- Challenge implementation checks Origin and Sec-Fetch-Site on browser POST mutations; Origin-less requests are allowed for non-browser clients. SameSite alone is not comprehensive CSRF protection and this guard does not replace server-side authentication.

## Migration plan — NOT implemented
A later Supabase/Firebase migration must first define identity mapping and verified Firebase ID-token checks on the server, RLS policies and transaction-safe booking uniqueness in Postgres, staging data migration, rollback, and load validation. The founder must authorize this separately. No credentials are in this repository.

## Deployment
Preserve existing production project. A GitHub push does **not** alone prove Vercel auto-deploy or update the target URL; confirm Vercel project ↔ repository linkage and a successful deployment for the exact commit. The specified challenge URL is `https://arizonaprojectcodex.vercel.app/`; public inspection was inconclusive at the time of this document.
