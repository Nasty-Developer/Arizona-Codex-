# Arizona challenge QA report — 2026-12-29

## Authoritative source and commit

- Repository: https://github.com/Nasty-Developer/Arizona-Codex-
- Merged change: PR #1, squash commit `a8b3939b6bf3bc81543b1117526311a52612f631`.
- Baseline inherited from pre-challenge work: `2f7a5bf60e286932c9b62dd49a3f3d6f92d1a283`.

## Actual CI test results

| Check | Verified result | Evidence |
| --- | --- | --- |
| `npm ci` | Passed | [Main Actions run](https://github.com/Nasty-Developer/Arizona-Codex-/actions/runs/52560183413) |
| `npm run lint` | Passed | Same run |
| `npm run typecheck` | Passed | Same run |
| `npm test` (Vitest) | **92 passed / 7 test files** | Same run, job logs 2026-12-29 16:09:09 UTC |
| `npm run build` | Passed; Next.js build compiled, 36/36 static generation entries | Same run |
| PR quality gates | Passed on SHA `d12299233aaa9f1c32d02f9e16de9cbdffd5a548` | [PR Actions run](https://github.com/Nasty-Developer/Arizona-Codex-/actions/runs/52559885994) |
| Live target-domain smoke | **Failed** (homepage 200; three downstream checks 404) | [Production smoke run](https://github.com/Nasty-Developer/Arizona-Codex-/actions/runs/52560183391) |
| Fresh state-changing marketplace end-to-end | **Not executed** in this session | Would modify actual user/booking/business records; requires isolated staging |

The main quality run includes 4 inherited test files (70 tests) and 3 newly added challenge suites: action payload validation (9), booking action affordances (8), and request origin verification (5), total **92**. Output is actual GitHub runner output, not an estimate.

## Production verification — failed, not a deployment success

At the specified domain `https://arizonaprojectcodex.vercel.app/`, the read-only Actions smoke ran 12 attempts from 2026-12-29 16:08:53 to 16:10:47 UTC:

| Endpoint | Observed status | Result |
| --- | --- | --- |
| `GET /` | 200; Arizona brand/landing copy present | Partial success (could be reserved placeholder) |
| `GET /categories` | **404** | Fail |
| `GET /login` | **404** | Fail |
| `POST /api/az/catalog.categories` with `{}` | **404** | Fail |

Thus the **functional Next.js marketplace was NOT verified as deployed to the target Vercel URL**. A 200 homepage alone does not prove the application. A likely configuration issue is that the target Vercel project is not building and aliasing this repository's `main` output, but only Vercel project/deployment inspection can identify the root cause. GitHub code and CI cannot alter Vercel's existing project linkage without an authorized Vercel integration. Do not mark SHIP complete.

Do not deploy to `arizona-demo.vercel.app` as a workaround: it is a separate protected demo.

## Scope of verification and risks

Existing prior `docs/production-report.md` claims 71 API assertions and 30 web assertions on an earlier version of the Base44 backend. Those are **historical**. The newly wired provider confirmation/decline/complete/no-show/cancel, customer cancellation, offering editor and profile editor compile and are API-connected, but no fresh live end-to-end interaction was executed against the target domain. Authentication remains first-party; database remains Base44. No Supabase/Firebase migration, email delivery, real payments or object storage is configured.

Security improvements include URL-bound action dispatch, malformed payload rejection, browser Origin/Fetch-Metadata check, and corresponding tests. Remaining limitations include Origin-less requests, unsafe email verification shortcut in pre-existing backend, no database booking uniqueness transaction, and pre-existing 70 entity reads/minute quota. See `docs/DATABASE.md` and `docs/CODEX-EVIDENCE-PACK.md`.

## Next release gate

Use the **existing** Vercel project associated with `arizonaprojectcodex.vercel.app`: verify project settings → Git repository `Nasty-Developer/Arizona-Codex-`, production branch `main`, framework Next.js and root directory. Inspect deployment/build logs for merge SHA `a8b3939b6bf3bc81543b1117526311a52612f631`, trigger a deployment of that commit without creating a replacement project, then rerun `production-smoke`. This step needs Vercel access; current ChatGPT Vercel plugin connection has not been confirmed.
