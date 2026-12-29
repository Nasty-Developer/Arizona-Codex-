# Arizona — Codex engineering instructions

## Mission
Deliver a verifiable, functional, security-conscious marketplace MVP for the GeeksforGeeks × OpenAI Build with Codex Challenge without changing Arizona's approved visual identity. Preserve the existing deployed app and use a reviewable pull request.

## Current architecture and provenance
- Next.js 16 App Router, React 19, TypeScript and Tailwind v4.
- Base44-origin backend `functions/arizonaApi.ts`, Base44 managed entity store, and server-mediated `/api/az/[action]` API proxy.
- Existing first-party session authentication is NOT Firebase; existing store is NOT Supabase. Do not claim otherwise.
- Previously delivered work, fixtures, tests and existing project documentation are baseline, not newly authored Codex work. See `docs/CODEX-EVIDENCE-PACK.md`.

## Working rules
1. Audit existing routes, UI, API contracts, tests, and deployment before editing.
2. Preserve brand, logo, typography, theme, search composition and all working flows.
3. No new production database, auth cutover, payment collection, or destructive migration without explicit owner approval.
4. No plaintext credentials, customer data, service-role keys, or backend private records in commits, screenshots, or logs.
5. Public and private API paths must remain separate; authorization must be enforced in the backend, not solely in React.
6. Validate request bodies; do not allow client request properties to override the authenticated action.
7. Add tests before claiming a regression is fixed.
8. Run `npm ci && npm run lint && npm run typecheck && npm test && npm run build`; report any stage not actually executed.
9. Web E2E tests mutate backend state and may require a seeded admin account; never run them against production by default.
10. Deploy only to the explicitly authorized Vercel project, after verifying the linked repository, environment and preview deployment.
11. Maintain evidence pack with exact prompts, obtainable timestamps, commit SHAs, model/effort/token data only if available, and frank limitations.
12. Use focused commits and a PR; never rewrite or force-push the existing production branch.

## Priority order
Critical security defects → build/CI gates → core marketplace journeys → documentation/evidence → optional enhancements.

## Permanent project scope (owner instruction — 30 December 2026)

**Arizona Codex is the only authorized project for Arizona changes.**
- GitHub repository: https://github.com/Nasty-Developer/Arizona-Codex-
- Production URL: https://arizonaprojectcodex.vercel.app/
- Authorized Vercel project: `arizonaprojectcodex` (project ID `prj_eouhocNboZ5jFHOmsu0RnvIsYdJP`).

Never modify the original Arizona project, `arizona-demo.vercel.app`, or any other repository or deployment. Never create an alternative production URL without the owner's explicit approval. Verify the exact GitHub repository, Vercel project and production domain before making changes; ship approved work exclusively to that domain. A pre-release preview of this same Vercel project is permitted for release verification, not as another production URL. Preserve the original hackathon submission commit and evidence pack; label subsequent work as post-submission development. Do not ask the owner to pick an Arizona version again. If a future request would conflict with this scope, obtain explicit owner approval before taking action.
