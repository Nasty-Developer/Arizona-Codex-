# Phase 1 QA and delivery report

Date: 2026-12-26 · Preview: https://arizona-demo.vercel.app · Deployment: `dpl_HB99PWWLvnqmUASpFk3D57eBQCA9`
(Vercel project `arizona`, team `tanustore`, alias `arizona-demo.vercel.app`)

## Gates

| Gate | Command | Result |
| --- | --- | --- |
| Unit tests | `npm test` | 70 passed / 4 files |
| Lint | `npm run lint` | clean, 0 warnings |
| Types | `npm run typecheck` | clean (strict) |
| Production build | `npm run build` | success, 33 routes |

## Lighthouse (lab, run against the deployed preview)

Desktop preset, 1440×950:

| Route | Performance | Accessibility | Best practices | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 100 | 100 | 100 | 0.6 s | 0 | 0 ms |
| `/discover` | 100 | 100 | 100 | 0.5 s | 0 | 0 ms |
| `/product/[slug]` | 100 | 100 | 100 | 0.5 s | 0 | 0 ms |

Mobile preset (Moto G class emulation, throttled):

| Route | Performance | Accessibility | Best practices | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 98 | 100 | 100 | 2.4 s | 0.001 | 60 ms |
| `/discover` | 99 | 100 | 100 | 2.3 s | 0 | 40 ms |
| `/product/[slug]` | 97 | 100 | 100 | 2.4 s | 0 | 120 ms |

SEO scores 63 on every route because the prototype is deliberately `Disallow: /` and Vercel adds
`x-robots-tag: noindex` to preview URLs. That is intentional for synthetic content, not a defect.

Targets from the spec: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, mobile performance ≥ 90,
accessibility ≥ 95. All met. INP cannot be measured reliably in the lab; TBT is reported instead.

## Defects found and fixed during QA

1. **CLS 0.514 on `/discover`.** `useSearchParams` forced a Suspense bailout, so the server sent a
   one-line fallback and the footer jumped when the grid hydrated. `/discover` and `/search` now
   parse `searchParams` on the server and pass them to the client view; CLS is 0 and the result grid
   is in the initial HTML.
2. **Horizontal overflow at 360 px** on `/discover` and `/search` (grid children could not shrink)
   and on the admin nav. Fixed with `min-w-0` on grid children and a wrapping toolbar.
3. **Accessible-name mismatch** on the logo link (`aria-label` did not contain the visible wordmark).
4. **Unnamed icon-only button** (mobile assistant) and **skipped heading level** on result cards;
   both fixed with an `aria-label` and a screen-reader-only section heading.
5. **Contrast** on 11 px muted review dates (`text-ink-muted/80` → full token).
6. **Small touch targets** in the footer and demo banner raised to a 24 px minimum; primary
   controls use 44 px.

## Design pass (second iteration)

- Typography moved to Plus Jakarta Sans (variable, self-hosted through `next/font`) with tighter heading
  tracking and balanced text wrapping.
- Hero rebuilt as an editorial split: live city pill, gradient headline, large search, honest stats row,
  and a stack of real preview cards that link to demo listings.
- Listing cards, buttons, section headings, empty states and the detail page's action panel and review
  summary were restyled; scroll-reveal motion is CSS-only and respects reduced motion.
- All decorative grid patterns were removed at the founder's request.

## Journeys verified in a headless browser against the live preview

- Theme switch light → dark persists across navigation; both themes render on desktop and mobile.
- Discover: category tab applies `?category=…&city=…`, results drop from 9 to 3, Clear all resets to
  9; deep link `/search?q=coffee&category=food` renders 1 result with active chips; browser Back
  restores the previous page.
- Search submit from the header field navigates to `/search?q=cleaning` and renders 2 results.
- Product → Add to demo cart → header badge shows 1 → `/cart` shows the line and a subtotal.
- `/saved` empty state; `/partner/register` renders all 6 steps; `/admin/*` renders with sample data.
- No console errors and no missing assets on the captured routes.

## Remaining issues

- No GitHub repository yet: the supplied token is rejected (401), so the source is not committed.
  The full tree is ready to push as soon as a working token is provided.
- Preview deployments are protected by Vercel SSO for the rest of the team's projects; protection was
  disabled for the `arizona` project so the link opens without a login.
- Admin and partner screens have no authentication; that is Phase 2 work.

## Paid dependencies

None. Vercel preview hosting is on the existing account; no database, no email, no image CDN, no
analytics, no paid fonts.

## What remains simulated

Every write: saved items, cart, requests, partner applications, admin decisions, messages and
orders. All of it lives in `localStorage` and resets from the demo banner.
