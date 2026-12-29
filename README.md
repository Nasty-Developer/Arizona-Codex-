# Arizona — One Place

**A unified marketplace for local businesses, services, products and professional opportunities.**

- Challenge: GeeksforGeeks × OpenAI Build with Codex Challenge
- Source: https://github.com/Nasty-Developer/Arizona-Codex-
- Intended production: https://arizonaprojectcodex.vercel.app/
- Historical, separate demo: https://arizona-demo.vercel.app/ (do not modify)
- [Engineering architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE.md) · [Roadmap](docs/ROADMAP.md) · [Evidence pack](docs/CODEX-EVIDENCE-PACK.md)

> **Release status:** This README documents the GitHub source tree; it does not independently assert that a given commit has reached the target Vercel domain. Verify the deployment with `node scripts/verify-production.mjs` and the GitHub Actions smoke workflow. Do not describe sandbox payments as real or synthetic listings as verified businesses.

## Current architecture

| Component | Implementation |
| --- | --- |
| Web | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 |
| Branding | Existing Arizona logo, Plus Jakarta Sans, light/dark theme and reusable marketplace UI |
| API gateway | Same-origin `POST /api/az/[action]` Next.js handler with HttpOnly session cookie |
| Business API | Existing Base44 `functions/arizonaApi.ts` Deno function |
| Storage | Base44 managed document entities, **not PostgreSQL/Supabase** |
| Authentication | Existing first-party password/session implementation, **not Firebase** |
| Public reads | Cached server-side catalogue adapter (`src/lib/data/catalog.ts`) |
| Automation | GitHub Actions CI + read-only production smoke checks |

The original Base44-associated backend and UI were imported before this challenge work. Challenge contributions are itemized in the [evidence pack](docs/CODEX-EVIDENCE-PACK.md); no claim is made that Codex generated the original marketplace.

## User journeys in the source tree

- **Customer:** browse categories, universal search and filters, business detail and offerings; register and sign in; request a booking; view booking history, saved businesses and notifications. The challenge branch additionally adds an authenticated *cancel booking* control using `booking.updateStatus`.
- **Provider:** submit a business for moderation, create offerings, view owned businesses, bookings and enquiries, respond to enquiries. The challenge branch adds *confirm / decline / complete / no-show / cancel booking* controls, offering price and active-status editing, and a persistent business profile editor.
- **Administrator:** review pending businesses, moderation and dashboard statistics through role-checked backend API.
- **Demo-only / incomplete:** mobility, some assistant and legacy fixture routes, product checkout, photo uploads, transactional email, payments, and certain opportunity features. These must not be represented as production-ready.

Bookings and profile updates go through server-validated API actions and persist in Base44. Frontend button state is never the authorization boundary; the backend checks ownership. Booking transitions are constrained in the new UI; the legacy Base44 backend still requires stronger server-enforced transition validation.

## Install, run and test

Requirements: Node.js 22 and npm (use committed `package-lock.json`).

```bash
git clone https://github.com/Nasty-Developer/Arizona-Codex-.git
cd Arizona-Codex-
npm ci
npm run dev
```

Open http://localhost:3000.

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

All five quality steps run in `.github/workflows/ci.yml` on pull requests and pushes to `main`. CI uses `npm ci` and does not require production credentials.

### Read-only production verification

```bash
BASE=https://arizonaprojectcodex.vercel.app node scripts/verify-production.mjs
```

The smoke script reads the homepage, categories, login page, and the catalogue API. It does **not** create accounts, bookings, payments, or listings. `.github/workflows/production-smoke.yml` runs on pushes to `main` and by manual dispatch.

### State-changing E2E suites — staging only

`node scripts/api-e2e.mjs` and `BASE=<staging-url> node scripts/web-e2e.mjs` use seeded credentials and create/approve test records. Never execute them against live customer data without an explicitly isolated staging backend. Historical results are retained in `docs/production-report.md`; they are not the current CI output.

## Environment and external services

The current server transport uses an existing Base44 API endpoint when `ARIZONA_API_URL` is unset; production environments can override it with a **server-only** variable. An authorized migration may later introduce:

- `SUPABASE_URL` / Supabase service key for PostgreSQL (not active).
- Firebase Admin project credentials for token verification (not active).
- Transactional email, object storage and an approved payment provider (not active).

The names in `.env.example` are placeholders, **not a configured Supabase or Firebase integration**. Do not commit `.env`, Vercel tokens, service-role credentials, production data or customer records. Never prefix a private key with `NEXT_PUBLIC_`.

## Deployment and rollback

The authorized challenge domain is **https://arizonaprojectcodex.vercel.app/**. Use the existing connected Vercel project and repository; do not create an alternate project or change the separate demo. Verify that Vercel successfully built the exact commit from `main` and that `production-smoke` passed before marking the release complete.

If the target URL remains a placeholder, check the Vercel project's Git link, framework root, branch, build logs and domain alias. The GitHub repo itself cannot conclusively prove which Vercel project owns the alias.

## Known security and scale limits

- The older backend returns verification/reset tokens to API clients in the absence of a mail service; do **not** invite actual customer onboarding until proper verification is deployed.
- Password derivation was reported at 100,000 PBKDF2 iterations; review against current auth security guidance.
- The challenge Next.js proxy now rejects mismatched browser Origin and cross-site Fetch Metadata on mutations. Requests with no Origin remain allowed for server clients; this is **not** a full CSRF solution or a substitute for a backend token strategy.
- The Base44 backend enforces booking ownership but does not fully validate legal booking status transitions server-side.
- Existing Base44 database read quota is reported at **70 entity reads/minute per app**. Public cache is a mitigation, not proof of 1,000-user capacity.
- Booking conflicts are checked in application code, not protected by a PostgreSQL unique constraint or serializable transaction.
- Payments are sandbox-only. Existing records tagged as samples must remain visibly synthetic.
- Supabase migration, Firebase cutover, real email, photos and real commerce need explicit service configuration, staging tests and owner approval.

See `docs/DATABASE.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md` for migration and risk detail.

## Contributing and evidence integrity

See [AGENTS.md](AGENTS.md) for engineering rules. Keep PRs focused, run the quality gates, report actual test results, and update the [Codex Evidence Pack](docs/CODEX-EVIDENCE-PACK.md) with observed commits, tool calls, timestamps where available and honest Base44-versus-new-work attribution. Codex-specific token usage and reasoning effort are **unavailable unless the execution environment actually provides them**.
