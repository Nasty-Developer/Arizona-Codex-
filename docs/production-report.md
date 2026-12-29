# Arizona — integration audit and production status

Written 29 December 2026. This document covers the backend that actually exists, what it can and
cannot do, and what is still missing. Numbers here were measured, not estimated, unless marked.

---

## 1. Integration audit

### 1.1 Database provider and backend architecture

| Layer | What is deployed |
| --- | --- |
| Frontend | Next.js 16 (App Router, React 19, Tailwind v4) on Vercel, project `arizona`, production domain `arizona-demo.vercel.app` |
| Server proxy | `src/app/api/az/[action]/route.ts` — HttpOnly session cookie → `x-arizona-session` header |
| API | One Deno HTTP function, `arizonaApi` (Base44 backend function, 50 actions) |
| Data | Base44 managed database: 20 entities, accessed service-role inside the function |
| Cache | Next `unstable_cache` at the edge for public catalogue reads, plus a 20 s in-process cache inside the function |

**The database is not PostgreSQL.** It is a managed document store. No Postgres credential,
Neon/Supabase account or provisioned database exists in this workspace, and the Vercel storage
provisioning endpoint (`POST /v1/storage/stores`) returns 404 for the token in use, so a managed
Postgres could not be created without a decision and a credential from you. Consequences:

- No foreign keys, no SQL transactions, no PostGIS. Referential integrity is enforced in the API
  code; geospatial filtering uses haversine in the function, not an indexed spatial type.
- Uniqueness (email, slug, one-review-per-business, no double booking) is enforced by
  read-before-write checks plus compensating checks, not by database constraints.
- The data layer is isolated in two files (`functions/arizonaApi.ts` and `src/lib/data/catalog.ts`)
  so moving to Postgres is a contained change, not a rewrite.

### 1.2 Entities (tables) in use

`MarketUser`, `MarketSession`, `Business`, `BusinessLocation`, `Category`, `Offering`,
`Availability`, `Booking`, `Order`, `Enquiry`, `Review`, `SavedBusiness`, `Notification`,
`Transaction`, `LedgerEntry`, `Dispute`, `AdminAuditLog`, `PlatformSetting`, `RateLimit`.

### 1.3 Authentication and storage services

- **Auth is first-party, not a third-party provider.** Passwords: PBKDF2-SHA256 with a per-user
  salt. Session: 32 random bytes, only the SHA-256 hash stored, 14-day expiry, HttpOnly + SameSite=Lax
  + Secure in production. Email verification and password reset use single-use hashed tokens with
  expiry. Failed logins increment a counter and lock the account temporarily.
- **PBKDF2 is capped at 100,000 iterations by the function runtime** (measured: 210,000 was rejected
  with `NotSupportedError`). That is below current OWASP guidance. Moving to Argon2id or scrypt is
  recommended before real traffic.
- **Roles**: `customer`, `business_owner`, `admin`, enforced in the function on every action, not in
  the UI. Verified by test: a customer calling `admin.stats` gets 403, signed-out callers get 401.
- **Storage: none wired.** `logo_url`, `photo_urls`, `photos` columns exist but are empty. No upload
  endpoint, no object storage, no image transformation. Businesses cannot add photos yet.
- **No email service.** Verification and reset tokens are returned by the API instead of being
  emailed. The register form verifies the account immediately with the returned token so the flow is
  usable; that shortcut must be removed once a mail provider is connected.

### 1.4 Backend read quota, usage and limits

The platform enforces **70 entity reads per minute per app** (measured from a 500 response:
`entity_list allows 70 requests per 60s for each caller of this app`). All function invocations share
one service identity, so this is a hard ceiling for the whole marketplace, not per user.

Mitigations in place:

- 20 s in-process catalogue cache inside the function (`CATALOGUE_TTL_MS`), invalidated on writes.
- Next edge cache: categories 60 s, featured 60 s, search 30 s, business detail 45 s.
- Negative results are never cached, so an approved listing appears immediately.
- `withRetry` backs off briefly on 429/rate-limit errors before failing.

Measured behaviour (single source IP, before edge caching was added):

| Scenario | Offered | 2xx | Non-2xx |
| --- | --- | --- | --- |
| `POST /api/az/catalog.search`, 10 concurrent, 12 s | 48 rps | 311 | 263 |
| `POST /api/az/catalog.search`, 50 concurrent, 12 s | 265 rps | 1,152 | 2,026 |
| `POST /api/az/catalog.search`, 100 concurrent, 12 s | 637 rps | 1,586 | 6,061 |

After edge caching, page loads are served from cache for 30–60 s and do not consume quota. The proxy
route (`/api/az/*`) is intentionally uncached because it carries sessions, so it still spends quota
per call.

**Honest conclusion: this backend cannot support 1,000 concurrent active users.** Sustained search
throughput is bounded by 70 entity reads per minute. A production launch needs Postgres (or a
database without this read ceiling) plus a cache tier, and the load tests must be re-run there.

### 1.5 Edge caching and invalidation

- Public catalogue reads only: `catalog.categories`, `catalog.featured`, `catalog.search`,
  `catalog.business`.
- Invalidation is time-based (`revalidate` 30–60 s) plus write-through: the function clears its own
  catalogue cache on business/offering/approval writes, and Next re-fetches after the window.
- **Private data is never cached.** Verified by test: `/account`, `/admin`, `/saved` return
  `private, no-cache, no-store, max-age=0, must-revalidate`; `/api/az/*` returns
  `no-store, private`; the session endpoint returns only the caller's own record or `null`.
- Pages that read the session use `cookies()`, which forces dynamic rendering in Next.

### 1.6 External APIs already integrated

| Service | Used for | Status |
| --- | --- | --- |
| Vercel API | deployments, aliases | working |
| Base44 function runtime + SDK | API and data | working |
| Google Fonts | Plus Jakarta Sans, self-hosted at build | working |
| Everything else | — | none |

No maps, no geocoding, no email, no payments, no object storage, no error tracking, no analytics.

### 1.7 Missing services and credentials — needed from you

1. **Postgres URL** (Neon/Supabase/RDS) if the literal requirement matters. Without it the app stays
   on the managed document store.
2. **Email provider** (Resend, Postmark or SES) + API key and a verified sending domain. Required to
   stop returning verification tokens in API responses.
3. **Payment provider** (Razorpay for India, or Stripe) + keys. Sandbox transactions are recorded
   internally today; no card is ever charged.
4. **Object storage** (S3, Cloudinary or Supabase Storage) + credentials for business logos and photos.
5. **Optional**: Redis/Upstash for shared caching across isolates, Sentry for error tracking, a
   transactional SMS provider.

### 1.8 Cost estimate (verify current pricing before committing)

| Item | Tier | Estimated monthly |
| --- | --- | --- |
| Vercel | Hobby (current) | $0; Pro is $20/user if team features or higher limits are needed |
| Base44 | your existing plan | unknown — plan limits are not visible from here |
| Managed Postgres (Neon/Supabase) | free tier to start | $0 → ~$19–25 once out of free tier |
| Email (Resend) | free 3k/month | $0 → ~$20 |
| Object storage | free tier | $0 → ~$5 |
| Payments | per transaction | ~2% of captured volume (Razorpay domestic) |
| Redis (optional) | free tier | $0 → ~$10 |

---

## 2. What is completed and verified

Backend (71/71 API assertions passing, `scripts/api-e2e.mjs`):

- Registration, login, logout, email verification, password reset request + reset, password change,
  session listing and revocation, failed-login lockout.
- Role-based access control on every action; admin actions audited to `AdminAuditLog`.
- Catalogue search: name, description, offering names, category, city, area, geo radius and distance
  sort (haversine), typo tolerance (Levenshtein), relevance ranking, filters, sorting, pagination,
  autocomplete, recent-search logging.
- Business onboarding (`business.create`, pending by default), admin approval/rejection with
  notification, public visibility only after approval.
- Offerings, availability slots, business analytics, owner-scoped listings.
- Bookings: slot validation, past-date rejection, duplicate-slot rejection (409), owner
  confirm/decline/complete, commission computed at the configured rate (2% default), sandbox
  `Transaction` + `LedgerEntry` on confirmation, refund state on cancel.
- Enquiries: create, duplicate suppression, owner reply, customer notification.
- Reviews: only after a completed booking, one per business, aggregates onto the business rating.
- Saved businesses, notifications with unread counts, disputes, platform settings, audit history,
  health endpoint.

Web layer (30/30 checks passing, `scripts/web-e2e.mjs`):

- Home, discover, search, category, categories, business detail all render database rows.
- Register → verify → book through the site proxy; the booking reference appears in `/account`.
- Pending listing is hidden from the public (not-found page, `x-robots-tag: noindex`); after admin
  approval it is publicly visible immediately.
- Admin gate blocks signed-out visitors; signed-in admin sees live stats and applications.
- Private surfaces and the session endpoint are not publicly cacheable.

Performance (measured on the preview of this build): Lighthouse desktop **100 / 100 / 100**
(performance / accessibility / best practices); mobile **96 / 100 / 100**, LCP 2.3 s, CLS 0.

## 3. Pending (designed, not built)

- Product orders and checkout: `Order` entity and cart exist in the UI only; no order actions.
- Photo/logo upload and image optimisation.
- Email delivery, so verification and reset stop returning tokens in responses.
- Customer `/requests` and `/messages` now show an honest "not connected" state instead of demo data.
- Partner settings page redirects to the dashboard; no profile or payout settings form.
- Business analytics is an API action without a chart UI.
- Mobility, assistant panel and the role switcher are still demo surfaces.
- 18 seeded businesses are marked `Sample` on cards and should be deleted or replaced before launch.

## 4. Blocked (needs your decision or a credential)

- **PostgreSQL migration** — needs a database URL and your approval to migrate; no duplicate database
  has been created and none will be without that approval.
- **Real payments** — needs a provider and your explicit approval to collect money.
- **Email, object storage, Redis** — need accounts and keys.
- **Load tests at 500 and 1,000 concurrent users** — the load generator tripped Vercel's bot
  mitigation (HTTP 403 "Security Checkpoint" after sustained bursts from one IP), and the backend read
  quota caps throughput long before 1,000 users anyway. Both need a distributed load generator and a
  database without the read ceiling.

## 5. Security assessment

Implemented: server-side validation on every input, parameterised entity access (no string-concatenated
queries), output escaping through React, HttpOnly/SameSite/Secure cookies, hashed session and reset
tokens, per-route rate limits on auth actions, role checks in the API, admin audit log, secrets only in
server-side environment variables (no key is present in any client bundle).

Open risks:

1. PBKDF2 at 100k iterations — below OWASP guidance; migrate to Argon2id/scrypt.
2. No CSRF token; the API relies on SameSite=Lax plus a JSON-only content type. Acceptable for now,
   should be hardened before launch.
3. Email verification is auto-completed at registration because no mail provider is connected.
4. Booking conflicts are prevented by a check-then-write plus a compensating duplicate check, not a
   database constraint; a race is possible under heavy concurrency.
5. No upload pipeline, so no file-upload attack surface yet, but also no scanning story.
6. Rate limiting lives in a single entity and is best-effort under concurrency.

## 6. Deployment status

- Production domain `arizona-demo.vercel.app` serves this build (aliased after the 30/30 web suite).
- Preview of the same build: see the latest deployment in the Vercel project `arizona`.
- Design, layout, centred search, dark mode and animations are unchanged.
- Rollback: re-alias to `dpl_35pmrPAQttvvBPw58Bw6X3SZ79dw` (the previous frontend-only build).

## 7. Reproduce

```bash
npm run build && npm test          # unit tests: 70 passing
node scripts/api-e2e.mjs           # API suite against the deployed function
BASE=https://arizona-demo.vercel.app node scripts/web-e2e.mjs
```
