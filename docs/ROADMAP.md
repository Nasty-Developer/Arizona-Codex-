# Arizona — challenge MVP roadmap

Status recorded 2026-12-29. Prioritize a working, honest demonstration over a redesign.

| Priority | Work | Acceptance criterion | Status |
| --- | --- | --- | --- |
| P0 | Audit original stack | Source/report facts separated from runtime claims | Documented |
| P0 | Preserve site and original code | Work on isolated branch with PR | PR #1 open; original UI retained |
| P0 | Prevent request-body action override | Proxy always dispatches path action, rejects malformed JSON | Implemented in challenge branch |
| P0 | CI | PR/push runs npm ci, lint, typecheck, tests, build | First PR run verified success; latest changes pending recheck |
| P0 | E2E guardrails | No production data mutation by default | Read-only production smoke; mutation suites intentionally excluded |
| P0 | Evidence and provenance | All eight stages recorded, missing metadata explicit | Maintained |
| P1 | Verify preview | Preview tests and build checks green | Latest CI pending; manual browser E2E not run |
| P1 | Verify target Vercel URL | Exact commit responds at target domain | Read-only smoke workflow created; live verification pending |
| P1 | Provider booking management | Real API transitions from provider and customer screens | Implemented; CI and live acceptance pending |
| P1 | Provider profile and offerings | Save business details; update service prices and activity | Implemented; CI and live acceptance pending |
| P1 | Real email verification | No raw verification tokens in client responses | Requires provider and backend integration |
| P1 | Transaction-safe bookings | DB uniqueness with concurrency tests | Requires PostgreSQL migration |
| P2 | Supabase + Firebase | Auth trust boundary, RLS, staging & rollback | Requires credentials and approval |
| P2 | Payments, file uploads, checkout | Provider SDKs and secure webhook flow | Not in challenge MVP |

## Acceptance walkthrough
1. Homepage → categories → search/filter → business detail.
2. Register/login and return to account.
3. Customer creates booking → owner sees request → owner updates status.
4. Partner submits business → admin reviews → approved business becomes publicly visible.
5. Private and admin routes reject anonymous/unauthorized access.
6. Desktop/mobile responsive, accessibility and no critical console/network errors.
7. CI completes; target deployment is verified against the commit. If unmet, disclose.

Existing `scripts/api-e2e.mjs` and `scripts/web-e2e.mjs` test some of these flows but use remote state and assumptions about seeded credentials; only use them in explicitly authorized isolated environments.
