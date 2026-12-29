# Route inventory

33 route files, all reachable and covered by `src/lib/routes.test.ts`.

## Public

| Route | Purpose | Data |
| --- | --- | --- |
| `/` | Homepage: hero search, category shortcuts, nearby discovery, popular services, products and food collections, freelancers, how it works, trust, FAQ, partner CTA | fixtures |
| `/discover` | Everything in the catalogue, defaults to the selected demo city. Server-rendered from query params | fixtures + query |
| `/search` | Same engine, query-first. Server-rendered from query params | fixtures + query |
| `/categories` | Full category taxonomy with counts | fixtures |
| `/category/[slug]` | Category landing with facets and results | fixtures |
| `/business/[slug]` | Business detail: hours, services, reviews, request CTA | fixtures + demo state |
| `/product/[slug]` | Product detail: variants, delivery notes, add to cart | fixtures + cart |
| `/service/[slug]` | Service detail: packages, availability, request CTA | fixtures + requests |
| `/restaurant/[slug]` | Restaurant detail: menu sections, order CTA | fixtures |
| `/freelancer/[slug]` | Freelancer profile: portfolio tiles, packages, availability | fixtures |
| `/mobility` | Mobility preview (rides and rentals) with a demo-only disclaimer | fixtures |
| `/help` | Help centre, FAQ, request form, contact routes | fixtures + requests |
| `/about` | What the prototype is and what it is not | static |
| `/privacy`, `/terms` | Legal placeholders marked as unapproved drafts | static |

## Account (demo session)

| Route | Purpose |
| --- | --- |
| `/account` | Overview: recent activity, shortcuts |
| `/saved` | Saved listings with empty state |
| `/cart` | Cart with quantity, removal, subtotal, demo checkout |
| `/orders` | Sample order history with status |
| `/requests` | Requests the demo user sent, with status timeline |
| `/messages` | Sample threads with businesses |
| `/settings` | Theme, city, notification preferences (local only) |

## Partner

| Route | Purpose |
| --- | --- |
| `/partner` | Marketing page and onboarding explanation |
| `/partner/register` | 6-step application wizard with validation and a submitted state |
| `/partner/dashboard` | Overview: views, requests, listing status |
| `/partner/listings` | Listing management with draft/published states |
| `/partner/requests` | Customer requests with accept/decline |
| `/partner/settings` | Business profile and notification preferences |

## Admin (demo, no role enforcement)

| Route | Purpose |
| --- | --- |
| `/admin` | Overview: counts, queue health, recent activity |
| `/admin/applications` | Partner applications with approve/reject and notes |
| `/admin/listings` | Listing moderation and featured toggles |
| `/admin/requests` | Customer request triage |
| `/admin/reports` | Report triage, category preview |

## System

| Route | Purpose |
| --- | --- |
| `not-found.tsx` | Custom 404 with recovery links |
| `loading.tsx`, `error.tsx` | Loading skeleton and error boundary |
| `robots.ts` | `Disallow: /` (synthetic data must not be indexed) |
| `icon.png` | Favicon derived from the founder's logo |
