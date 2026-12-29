# Arizona — Authentic Build with Codex Challenge Evidence Pack

**Prepared:** 29 December 2026 (Asia/Kolkata)  
**Challenge:** GeeksforGeeks × OpenAI Build with Codex Challenge  
**Project:** Arizona — One Place  
**Repository:** https://github.com/Nasty-Developer/Arizona-Codex-  
**Requested production URL:** https://arizonaprojectcodex.vercel.app/  
**Baseline inherited commit:** `2f7a5bf60e286932c9b62dd49a3f3d6f92d1a283`  
**Merged challenge PR:** https://github.com/Nasty-Developer/Arizona-Codex-/pull/1  
**Squash merge into main:** `a8b3939b6bf3bc81543b1117526311a52612f631` (2026-12-29; observed in connected GitHub)  
**Final test report:** [docs/TEST-REPORT-2026-12-29.md](TEST-REPORT-2026-12-29.md)

## Integrity and attribution

The repository contains substantial **pre-existing Arizona/Base44 work**. Earlier UI, branding, pages, Base44 API code and database were present in the audited baseline. The challenge session did **not** originate all of those assets and does not claim it did. The work described below is the set of commits made through a connected GitHub integration in an assistant session. This is **not** an exported Codex CLI/IDE trace; a distinct Codex runtime was not established. Model token counts and reasoning effort are not exposed and must not be fabricated. Project authentication is currently first-party sessions; data storage is Base44 entities. **Supabase and Firebase have not been integrated.**

## Lifecycle record

### 1. UNDERSTAND — repository and runtime architecture

Observed baseline source: `package.json`, repository tree, frontend routes/components, `src/lib/api/*`, `src/lib/data/catalog.ts`, `src/app/api/az/[action]/route.ts`, `functions/arizonaApi.ts`, tests, README and production/QA/backend reports. Architecture is **Next.js 16, React 19, TypeScript and Tailwind CSS v4** on Vercel, with a same-origin JSON API proxy forwarding a session cookie to a **Base44 Deno function** backed by Base44 managed document entities. The predecessor work had search, authentication, business creation, booking, enquiries, moderation and role checks. Historical reports assert 71/71 backend and 30/30 web checks; they were not rerun for this challenge.

Known inherited limits: no transaction-safe SQL uniqueness for slots, reported 70 entity reads per minute per app, sandbox-only transactions, no real payment collection, no outgoing verification email, image uploads incomplete, and several demo-only customer routes.

### 2. PLAN — recorded engineering strategy

Created `AGENTS.md`, `docs/ARCHITECTURE.md` (Mermaid diagram), `docs/ROADMAP.md` and this evidence file. Prioritized a working existing backend/UI, real provider/customer updates through the API, security, tests and production verification. Explicitly deferred destructive database/auth migration without credentials and approval. Kept separate `arizona-demo.vercel.app` unchanged.

### 3. BUILD — actual code contributions

- Fixed Next proxy action-dispatch bug: client-supplied JSON `action` cannot override the action selected by the URL. Malformed/non-object JSON returns 400; added unit tests.
- Added browser Origin and Sec-Fetch-Site checks for session-bearing API requests, with tests. Origin-less server requests remain allowed, so this is not a complete CSRF solution.
- Built reusable `BookingStatusActions` client component wired to the existing `booking.updateStatus` API, enabling providers to confirm, decline, complete, mark no-show or cancel applicable bookings. Added the controls to `/partner/requests`.
- Added customer cancellation action to `/account`, backed by the same authenticated API.
- Implemented provider offering editing (service name, price in INR, active/inactive state) via `business.offering.update` in `/partner/listings`.
- Replaced `/partner/settings` redirect with persistent profile editing (name, description, area, address, phone) using `business.update`, linked from the provider dashboard.
- Added two CI workflows and a read-only production smoke script.

All changes preserve existing Arizona visuals. **New UI code was compiled and unit tested; a fresh live browser walkthrough of every new action was not performed.** The Base44 backend is inherited, and its existing role/ownership checks remain the enforcement boundary. No new Supabase/Firebase, payment or uploads were introduced.

### 4. TEST — actual results and missing proof

GitHub Actions `Arizona quality gates` PR run [52559885994](https://github.com/Nasty-Developer/Arizona-Codex-/actions/runs/52559885994) on head `d12299233aaa9f1c32d02f9e16de9cbdffd5a548` completed **successfully**, covering `npm ci`, ESLint, TypeScript, **92 passing Vitest tests across 7 files**, and Next.js production build with **36/36** static generation entries. The post-merge main run [52560183413](https://github.com/Nasty-Developer/Arizona-Codex-/actions/runs/52560183413) also **passed** with 92/92 tests and a successful production build. GitHub log timestamps include 2026-12-29 16:09:09 UTC (92 tests) and 16:09:17 UTC (static generation).

The 92 comprise 70 inherited unit assertions and 22 new challenge assertions: `action-payload` (9), `booking-actions` (8), `request-origin` (5). No new state-mutating API E2E was performed: existing E2E scripts create users, bookings, approvals and other rows and require isolated staging. Historical 71/71 and 30/30 reports are *historical*, not fresh evidence.

### 5. REVIEW — security, performance, accessibility

Fixed the action override and added an Origin/Fetch-Metadata rejection guard. Existing UI patterns and responsive components were retained; provider booking table now horizontally scrolls on smaller screens, with accessible action labels, live error feedback and disabled busy states. CI lint/typecheck/build passed.

Still unresolved: weak inherited password-work-factor and email verification shortcut, Origin-less writes, booking state transition checks not enforced as a strict server-side state machine, document-store booking race conditions, Base44 per-app quota, no live accessibility/Lighthouse retest in this session. Do not claim enterprise-ready auth, high-concurrency capacity or a passed security penetration test.

### 6. DOCUMENT — authored artifacts

Created/updated `AGENTS.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/ROADMAP.md`, `docs/TEST-REPORT-2026-12-29.md` and this evidence pack. README now documents the real inherited backend instead of presenting the old Phase 1 frontend-only state as current.

### 7. SHIP — GitHub complete, target Vercel deployment **NOT verified**

PR #1 was squash-merged to `main` as `a8b3939b6bf3bc81543b1117526311a52612f631`. Main CI succeeded. A separate read-only production smoke [run 52560183391](https://github.com/Nasty-Developer/Arizona-Codex-/actions/runs/52560183391), executed 12 attempts from approximately 2026-12-29 16:08:53 to 16:10:47 UTC, **failed**:

| Read-only endpoint | Observed |
| --- | --- |
| GET `/` | HTTP 200; Arizona text found (may be placeholder) |
| GET `/categories` | HTTP **404** |
| GET `/login` | HTTP **404** |
| POST `/api/az/catalog.categories` with `{}` | HTTP **404** |

Therefore **the specified target domain has not been confirmed as running the Next.js marketplace**. GitHub code being merged is not equivalent to a Vercel production deployment. The Vercel project ↔ GitHub repository/branch linkage, root directory and domain alias require inspection in the existing Vercel project. No alternative project or URL was created, and the separate demo was not altered. Current ChatGPT Vercel plugin was not connected during this run; no direct Vercel deployment tool was used. No secret token is recorded here.

### 8. AUTOMATE — reproducible gates

`.github/workflows/ci.yml` runs locked dependency installation, lint, typecheck, unit tests and a Next.js production build on PRs and main pushes. `.github/workflows/production-smoke.yml` runs read-only frontend/backend checks against the exact target URL on main pushes or manual dispatch. Actual first post-merge production smoke failed; the workflow correctly surfaced the discrepancy instead of declaring success.

## Prompt and tool-response record

**Prompt 1 (2026-12-29; verbatim excerpt, original full text in chat):**
> You are my senior software engineering assistant for the GeeksforGeeks × OpenAI Build with Codex Challenge.

> Complete the eight official lifecycle stages: UNDERSTAND, PLAN, BUILD, TEST, REVIEW, DOCUMENT, SHIP, AUTOMATE.

> Never invent missing metadata or evidence. Mark unavailable information explicitly.

**Prompt 2 (2026-12-29; verbatim excerpt from follow-up request, not a complete reproduction):**
> Do not stop after repository analysis, planning or documentation. Proceed with actual implementation, testing and deployment.

> Deploy the working Arizona application to: https://arizonaprojectcodex.vercel.app/

> Do not change this URL, create a replacement production project or modify the separate Arizona demo website.

**Actual connected-tool response excerpts (not invented model text):**

```json
{"sha":"a8b3939b6bf3bc81543b1117526311a52612f631","merged":true,"message":"Pull Request successfully merged"}
{"run_id":52559885994,"event":"pull_request","status":"completed","conclusion":"success","tests":92}
{"run_id":52560183413,"event":"push","status":"completed","conclusion":"success","tests":92}
{"run_id":52560183391,"event":"push","status":"completed","conclusion":"failure"}
```

The `tests` fields above are **derived from observed GitHub job logs**, not fields copied verbatim from the run endpoint. The merge response keys/value were the connector's actual response. Assistant commentary in chat summarized progress; there is no separate Codex agent transcript available. Exact assistant tool-call timestamps beyond the cited GitHub workflow/commit timestamps were not exposed.

## Actual model, reasoning, usage, and capabilities

| Field | Evidence |
| --- | --- |
| Model visible in assistant session | **GPT-6** |
| Dedicated Codex CLI/IDE agent model | **Unavailable / no distinct Codex agent invocation established** |
| Reasoning effort | **Unavailable / not exposed** |
| Input/output token counts | **Unavailable / not exposed** |
| Codex-specific checkpoints, trace IDs, IDE logs | **Unavailable** |
| Tools actually used | Connected GitHub read/write, feature branch, file commits, PR creation/merge, GitHub Actions logs, local shell attempting clone (DNS failed), public webpage checks, PDF generation |
| Deployment direct API call | **Not performed** |
| Source date | 2026-12-29, GitHub UTC timestamps as above |

## Commit and provenance ledger

| Reference | Change |
| --- | --- |
| `2f7a5bf60e286932c9b62dd49a3f3d6f92d1a283` | Imported/pre-challenge Arizona source |
| `d8b1b9c5bb4fd75ba0dfd054b861030cf1fcb1d9` | Proxy route action hardening |
| `a4fd4a776583494dc78a64554b0c238b74265db2` | Booking action state helper |
| `87fc4fc03e1749f0f562fe1db32e12c375716c1b` | Provider/customer booking status controls |
| `7d6b20075ebee446e95930fa8c03cfd702e01f45` | Provider booking queue wiring |
| `29e5664c4c34e2308c42d2ba5878868a291f9063` | Customer booking cancellation |
| `b2cd932f705d08df143c4e1206579b7284bee4a5` | Offering edit component |
| `bea85fdfdcdaaabd8d3b8fb480cfc161ae1204f8` | Business profile edit component |
| `fae62487bb03ece6d6529b0e7bc82b43bc2d94ac` | Live partner settings page |
| `a23c17871b1a8032b90059a504b35f90bc4ed644` | Cross-origin write guard |
| `d12299233aaa9f1c32d02f9e16de9cbdffd5a548` | Final reviewed PR head |
| `a8b3939b6bf3bc81543b1117526311a52612f631` | Main squash merge |
| `948bd90254b4064ffabfa64535827bf45210847a` | Actual test report added after merge |

Other incremental feature, CI and documentation commits are preserved in [PR #1](https://github.com/Nasty-Developer/Arizona-Codex-/pull/1). Their features are not attributed to the original Base44 source.

## Remaining release blockers and limitations

1. **Vercel target is not the actual functional app:** fix existing project's repo/main linkage or deployment/alias; verify routes and backend, rerun read-only smoke.
2. **Real customer onboarding is not safe:** verification/reset token delivery and password storage hardening require authorized infrastructure.
3. **No fresh provider/customer two-account E2E demonstration** on the target; requires staging or explicitly authorized controlled synthetic accounts.
4. **No Supabase/Firebase migration:** would require real service configuration, user identity mapping, RLS, transactional booking uniqueness and rollback design.
5. **No production payments, object storage or genuine job-matching pipeline.**
6. **Base44 read quota limits scale:** do not claim 1,000 concurrent user readiness or throughput without independent load tests.

**Submission truth:** The GitHub implementation, 92 green unit tests, quality builds, documentation and CI automation are real. The eight lifecycle stages were addressed but the **SHIP production acceptance gate failed**. Any PDF conversion of this file should retain this disclosure and remain below 10 MB.
