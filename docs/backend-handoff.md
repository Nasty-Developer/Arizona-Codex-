# Backend handoff (Phase 2 input — not built)

Phase 1 is frontend only. This document lists what a backend must replace and the contracts the
frontend already assumes, so Phase 2 can be scoped without re-reading the UI code.

## What is simulated today

| Concern | Phase 1 behaviour | Phase 2 need |
| --- | --- | --- |
| Identity | No accounts. `demo-store.tsx` holds a single anonymous session | Auth provider, session, role claim (customer / partner / admin) |
| Persistence | `localStorage` key `arizona.*`, reset from the demo banner | Database with per-user rows and row-level security |
| Catalogue | `src/lib/fixtures/listings.ts` (~40 listings, 10 categories, 5 cities) | Listings table, media storage, search index |
| Search | `src/lib/search.ts` filters in memory | Query API with the same filter contract, server-side pagination |
| Requests | Created in the store, visible in `/requests` and `/admin/requests` | Requests table with status transitions (`src/lib/status.ts`) |
| Partner applications | 6-step wizard writes to the store; admin approves | Applications table, document upload, review workflow, audit log |
| Orders / cart | Cart totals computed locally; checkout is a demo action | Orders, payments, idempotency, reconciliation |
| Messages | Static threads | Threads, participants, delivery, moderation |
| Admin | Open demo screens, no auth | Server-enforced roles, audit log on every mutation |

## Contracts the frontend already depends on

- **Listing shape** (`src/lib/types.ts`): `slug`, `title`, `kind`, `categorySlug`, `cityId`, `price`,
  `rating`, `reviewCount`, `availability`, `status`, `featured`, `schematic`.
- **Status machines** (`src/lib/status.ts`, unit tested): application
  `draft → submitted → in_review → approved | rejected`; listing
  `draft → in_review → published | rejected → paused`; request
  `open → matched → in_progress → completed | cancelled`.
- **Search filter contract** (`src/lib/search.ts`): `q`, `categorySlug`, `cityId`, `kind`,
  `priceMin`, `priceMax`, `ratingMin`, `availability`, `sort`, `page`, `pageSize`. Any API should
  accept and return the same field names so the UI needs no rewrite.
- **Visibility rule**: only `status === "published"` listings appear in public search; the demo
  admin approval action flips that flag, which is what proves public visibility end to end.

## Suggested stack (per the spec, needs founder approval)

Supabase (Postgres, storage for documents, RLS) behind a thin Node/Express API if server-side
logic grows; Render for hosting that API. Add Redis only if measurement shows a need. Never expose
service-role keys to the client. Firebase identity with Supabase requires an explicit trust
boundary rather than assuming interchangeable tokens.

## Security notes for Phase 2

- Phase 1 makes no security claims: role checks, audit logs, rate limits and validation must all be
  server-side before this is exposed to real users.
- Request and application payloads currently contain free text; validate and sanitise server-side.
- Payments, commission, moderation and retention policies need separate design and approval.
