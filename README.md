# Arizona — Phase 1 frontend prototype

A clickable marketplace frontend for **Arizona** ("Everything you need. One place.") built to the
Phase 1 frontend specification. Everything is synthetic: no backend, no payments, no real users.
All state lives in `localStorage` under the `arizona.*` namespace.

- Live preview: https://arizona-demo.vercel.app
- Stack: Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · lucide-react
- Type: Plus Jakarta Sans, self-hosted at build time through `next/font`
- Tests: Vitest (70 unit tests)

## Local setup

```bash
npm install        # Node 20+ (built and deployed on Node 22)
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (all routes prerendered or server-rendered) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit suite, 70 tests |
| `npm run test:watch` | Vitest in watch mode |

Package manager: **npm** (`package-lock.json` is committed).

## Architecture

```
src/
  app/                     Route segments (App Router). Pages are thin; views hold the UI.
  components/
    layout/                Header, mobile tab bar, footer, search field, theme toggle, demo banner
    home/                  Homepage sections (hero, categories, nearby, collections, FAQ…)
    search/                Discover/search view, filter panel, result grid and list
    listings/              Shared listing cards, detail shell, save button, review list
    account/               Saved, cart, orders, requests, messages, settings, help views
    partner/               Partner marketing page, 6-step registration wizard, dashboard
    admin/                 Admin overview, applications, listings, requests, reports
    assistant/             Local "assistant" panel (rule-based, no network calls)
    ui/                    Buttons, inputs, badges, dialogs, toasts, empty states, skeletons
  lib/
    fixtures/              Synthetic catalogue: listings, categories, cities, mobility, orders
    store/demo-store.tsx   Single React context: theme, city, saved, cart, requests, admin state
    search.ts              Pure filter/parse/serialize/facet helpers (unit tested)
    status.ts              Application, listing and request state machines (unit tested)
    repo/                  Read helpers that join fixtures with demo state
    assistant.ts           Rule-based intent matching for the assistant panel
```

Design rules: one shared `ListingCard` per domain, tokens in `app/globals.css`
(`--canvas`, `--surface`, `--surface-2`, `--ink`, `--ink-soft`, `--ink-muted`, `--line`,
`--accent`, `--danger`, `--success`, `--warning`), light and dark palettes, `prefers-reduced-motion`
respected, no hover-only functionality.

## Demo data and reset

Fixtures are imported statically, so the first paint already contains results (no loading flash).
Any change you make as a demo user (saved items, cart, requests, partner applications, admin
decisions) is written to `localStorage`. To start clean:

- Use **Reset demo data** in the demo banner, or
- Run `localStorage.clear()` in the browser console, or
- Open the site in a private window.

## Theme tokens and assets

- Colour, radius, shadow and motion tokens: `src/app/globals.css` (`@theme` block plus the
  `[data-theme="dark"]` overrides).
- Logo: `public/brand/infinite-a.png` (supplied by the founder) and the derived favicon
  `src/app/icon.png`. Category and listing imagery are CSS gradient placeholders with a glyph, so
  the prototype ships no stock photography.

## Environment variables

None are required. `.env.example` documents the optional names only; no secrets are committed.

## Deployment

The project builds as a standard Next.js app and deploys to Vercel with no configuration:

1. `vercel link` (project `arizona`), or import the repository in the Vercel dashboard.
2. Framework preset **Next.js**, build `next build`, install `npm install`, Node 22.
3. Deploy a preview first; promote to production only with the founder's explicit approval.

Current preview: https://arizona-demo.vercel.app (Vercel project `arizona`, team `tanustore`).

## Known limitations (Phase 1)

- No backend, auth, payments or email. Every submission is local demo state.
- Search, filters and pagination run in memory over ~40 fixture listings.
- Admin and partner areas are open demo screens; there is no role enforcement yet.
- `robots.txt` disallows crawling on purpose: the content is synthetic. Preview deployments also
  carry Vercel's `x-robots-tag: noindex`.
- Images are CSS placeholders, not photographs.


---

## December 29, 2026 — challenge integration note

**Important:** The original README above describes the older Phase 1 demo. The current source tree also includes a Base44-hosted backend and server-backed pages. See [architecture](docs/ARCHITECTURE.md), [production integration report](docs/production-report.md), [engineering instructions](AGENTS.md), and [challenge evidence pack](docs/CODEX-EVIDENCE-PACK.md).

### What exists versus what is proposed

- The current deployed backend is a Base44 Deno function with a Base44-managed document database, with a Next.js API proxy. Supabase and Firebase are **not integrated**.
- Earlier reports document accounts, listing search, inquiries, bookings, admin approval and partner tools. Those are inherited, not new work from this challenge.
- Challenge-specific code adds action-routing validation plus regression tests, documentation and automated GitHub checks. See the isolated branch and PR for exact commits.
- Real verification email, third-party payments, product checkout, uploads and relational booking transactions are not production-ready. Do not submit real user/customer data or collect real payments in the challenge prototype.

### Reproduce quality gates

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Actions runs the same gates. The state-changing E2E scripts are intentionally omitted from CI until an isolated seeded backend is authorized; running them against a production database would create accounts, bookings and approvals.

### Deployment safety

Use a preview deployment tied to the PR commit first; confirm the project's Vercel Git integration and environment configuration. Do not assume pushing to GitHub automatically updates `https://arizonaprojectcodex.vercel.app/`. Do not change the previously deployed `arizona-demo.vercel.app` project without explicit approval. See [roadmap](docs/ROADMAP.md) for the manual acceptance checklist.

### Provenance

Arizona branding, the original user interface, the Base44-integrated backend and historical reports predate this challenge branch. New changes are identified in the [evidence pack](docs/CODEX-EVIDENCE-PACK.md). Codex model traces and token telemetry are not claimed when not available.
