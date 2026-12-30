# Merchant onboarding: technical requirements report

Status: **frontend shipped, backend changes awaiting owner approval.** Nothing in this document has been implemented.
Prepared 30 December 2026 against commit `6903064` (Arizona Codex, `main`).

## 1. What was verified as already working

Reused rather than rebuilt, confirmed by reading the live code:

| Capability | Where | Notes |
|---|---|---|
| Business creation | `business.create` in `functions/arizonaApi.ts` | Accepts name, description, category, city, address, area, phone, email, website, logo_url, photo_urls (URLs), hours, service_areas, subcategory_slugs. Forces `status: "pending"`, `is_sample: false`. |
| Admin review | `business.update` (admin may set `draft`/`pending`/`approved`/`rejected`/`suspended`), `admin.businesses` | Applications queue and decision buttons already exist. |
| Owner self-service | `business.mine`, `/partner/dashboard`, `/partner/listings` | Owners edit their own records. |
| Public profile | `/business/[slug]`, `src/components/listings/business-page.tsx` | Logo, photos, hours, save, share, reviews. |
| Enquiries and bookings | `enquiry.create`, `enquiry.list`, `enquiry.respond`, `booking.*` | Customer to owner messaging exists. |
| Sample-data honesty | `src/lib/catalogue-provenance.ts` | Known seeded slugs are flagged and not presented as verified customer data. |

## 2. Gaps that block the full campaign brief

These need new storage, new actions or new infrastructure. Each is listed with the smallest change that satisfies it.

### 2.1 Business record fields (entity `Business`)

| Field | Type | Purpose |
|---|---|---|
| `whatsapp` | text, E.164 | WhatsApp action on the profile, opt-in only |
| `socials` | JSON `{instagram, linkedin, facebook, youtube}` | Step 2 collection |
| `consent_published` | boolean | Records publication consent |
| `consent_at`, `consent_source` | datetime, enum(`owner`,`admin`,`whatsapp`,`instagram`,`in_person`) | Audit trail for consent |
| `created_by_admin` | text (user id) | Distinguishes admin-assisted listings |
| `claim_status` | enum(`unclaimed`,`pending`,`claimed`) | Verified owner claims |
| `claimed_by_user_id` | text | Owner who claimed the profile |
| `acquisition_source` | enum(`whatsapp`,`instagram`,`linkedin`,`referral`,`direct`,`other`) | Growth attribution |
| `published_at` | datetime | First publication, for real reporting |
| `subcategory_slugs` enforcement | validation | Currently stored but not validated against `Category` |

`business.create` currently hard-codes `status: "pending"` and requires a signed-in user, so neither drafts nor
admin-assisted records can be created through the public action.

### 2.2 New actions

1. `business.createDraft` and `business.submitDraft`: save an incomplete application, resume it later. Needed for both
   owner self-serve and admin entry. Requires the fields above plus a `draft` status on creation.
2. `admin.business.create`: create a listing **on behalf of** a business with no owner account, setting
   `created_by_admin`, `consent_source` and `owner_user_id = null`. Today `business.create` would bind the record to the
   administrator's own account, which is why this flow was not shipped.
3. `business.claim` and `admin.business.claimDecision`: a verified owner claims an admin-created profile; approval moves
   `owner_user_id` to the claimant and records it in `AuditLog`.
4. `business.duplicateCheck`: fuzzy match on normalised name, phone and city before creation, returning candidates for an
   administrator to review. No automatic merging.
5. `business.publish` / `business.unpublish`: explicit publication separate from moderation status, so unpublishing
   keeps the review history intact.
6. `analytics.trackView` and `business.analytics` extension: per-profile view events, enquiry funnel and referral
   attribution. Must aggregate on the server; no client-side counters that can be inflated.

### 2.3 File storage and uploads

Logos and photographs currently accept **URLs only**. Real uploads need:

- A storage target and an upload action that accepts a file, validates MIME type and size (suggest 5 MB, JPEG/PNG/WebP),
  re-encodes to WebP and returns a public URL plus an optional signed URL for originals.
- Ownership metadata per asset (`business_id`, `uploaded_by`) so assets can be removed on deletion.
- Moderation note when a photo is rejected, and a documented retention period.
- Until this exists, the registration form asks for image links and says so plainly.

### 2.4 Products, services and prices

Products and pricing are not an entity today; `/partner/listings` manages business records, not a catalogue of offers.
A `BusinessOffering` entity is needed (`business_id`, `title`, `description`, `price_inr`, `price_note`, `duration_minutes`,
`is_active`, `photo_url`), with `offering.*` actions and dashboard CRUD. Price display must be owner-set only.

### 2.5 Transactional email

Approval, rejection, claim and enquiry notifications are in-app only (`notification.list`). Email needs a provider,
verified sending domain and templates. **Related existing risk:** `auth.register` and `auth.requestReset` return
verification and reset tokens in the API response; once email exists, those tokens should be delivered by mail and
removed from responses.

### 2.6 SEO and share previews

Per-business `generateMetadata` with canonical URL, Open Graph and Twitter tags, plus a generated OG image and a
`sitemap.ts` entry per approved business. Static metadata exists for pages; per-business metadata needs a server-side
read that does not expose pending records.

## 3. Sequence and effort

| Phase | Work | Estimate |
|---|---|---|
| 1 | Entity fields + `createDraft`/`submitDraft` + duplicate check | 1 day |
| 2 | `admin.business.create`, claim flow, audit entries | 1 day |
| 3 | Uploads and asset ownership | 1 day |
| 4 | Offerings entity and dashboard CRUD | 1.5 days |
| 5 | Analytics events, growth dashboard wiring | 1 day |
| 6 | Transactional email, token hardening | 1 day |
| 7 | Per-business SEO and OG images | 0.5 day |

## 4. Decisions needed before implementation

1. Approve the new `Business` fields and the three new statuses/claims semantics.
2. Approve admin-assisted creation with `owner_user_id = null` and a documented consent record.
3. Choose the storage target for uploads (Base44 file storage or an external bucket).
4. Confirm whether transactional email is in scope now, and confirm removal of tokens from API responses.
5. Confirm the retention period for rejected applications and uploaded assets.

No action in this report has been applied to the database, the backend function or any deployment.
