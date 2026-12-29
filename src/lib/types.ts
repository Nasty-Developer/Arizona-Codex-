/**
 * ARIZONA — shared domain contracts.
 *
 * Phase 1 note: these are frontend-facing interfaces only. They are shaped so a
 * real API can satisfy them later without rewriting UI code. No backend exists
 * in this phase and every record below is synthetic demo data.
 */

export type ISODateString = string;

/* ------------------------------------------------------------------ */
/* Geography                                                           */
/* ------------------------------------------------------------------ */

export interface City {
  id: string;
  name: string;
  region: string;
  /** Sample neighbourhoods. Fictional demo labels, not real addresses. */
  areas: string[];
}

/* ------------------------------------------------------------------ */
/* Taxonomy                                                            */
/* ------------------------------------------------------------------ */

export type CategorySlug =
  | "home-services"
  | "repairs"
  | "food"
  | "shopping"
  | "creative"
  | "health"
  | "learning"
  | "mobility"
  | "events"
  | "beauty";

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  /** Lucide icon name, resolved by the UI. */
  icon: string;
  /** Two hex stops used for the schematic tile. */
  tint: [string, string];
}

/* ------------------------------------------------------------------ */
/* Listings                                                            */
/* ------------------------------------------------------------------ */

export type ListingKind =
  | "product"
  | "business"
  | "service"
  | "restaurant"
  | "freelancer";

export type PriceUnit = "item" | "visit" | "hour" | "project" | "person" | "plate";

export type Availability = "available" | "limited" | "unavailable";

export type ModerationStatus = "draft" | "pending" | "approved" | "rejected" | "archived";

export interface Rating {
  /** Sample value. Never presented as a real review score. */
  value: number;
  count: number;
}

export interface Schematic {
  /** Deterministic gradient pair used instead of unlicensed photography. */
  tint: [string, string];
  /** Short glyph caption drawn inside the tile. */
  glyph: string;
}

export interface Listing {
  id: string;
  slug: string;
  kind: ListingKind;
  title: string;
  tagline: string;
  categorySlug: CategorySlug;
  cityId: string;
  area: string;
  priceInr: number | null;
  priceMaxInr: number | null;
  priceUnit: PriceUnit | null;
  rating: Rating | null;
  availability: Availability;
  tags: string[];
  description: string;
  highlights: string[];
  schematic: Schematic;
  status: ModerationStatus;
  featured: boolean;
  /** Present on listings that belong to a business profile. */
  businessSlug: string | null;
  /** True for seeded sample records that ship with the platform. */
  isSample?: boolean;
  createdAt: ISODateString;
}

export interface MenuItem {
  id: string;
  restaurantSlug: string;
  section: string;
  name: string;
  description: string;
  priceInr: number;
  /** Only set when the fixture actually supplies it. */
  dietary: Array<"veg" | "vegan" | "jain" | "gluten-free">;
}

export interface ProductVariant {
  id: string;
  listingSlug: string;
  label: string;
  priceDeltaInr: number;
  availability: Availability;
}

export interface FreelancerProfile {
  listingSlug: string;
  skills: string[];
  portfolio: Array<{ id: string; title: string; summary: string; tint: [string, string] }>;
  budgetMinInr: number;
  budgetMaxInr: number;
  turnaroundDays: number;
}

export interface BusinessProfile {
  slug: string;
  name: string;
  categorySlug: CategorySlug;
  cityId: string;
  area: string;
  about: string;
  hours: Array<{ day: string; label: string }>;
  serviceAreas: string[];
  /** Simulated only. Never a verification claim. */
  verification: "not-submitted" | "in-review" | "sample-verified";
  listingSlugs: string[];
}

export interface Review {
  id: string;
  listingSlug: string;
  authorLabel: string;
  rating: number;
  body: string;
  createdAt: ISODateString;
  /** Always true in Phase 1. */
  sample: true;
}

/* ------------------------------------------------------------------ */
/* Customer demo state                                                 */
/* ------------------------------------------------------------------ */

export interface CartItem {
  listingId: string;
  quantity: number;
  /** Set when the line came from a restaurant menu item rather than the listing itself. */
  menuItemId?: string | null;
  label?: string | null;
  unitPriceInr?: number | null;
}

export interface CartLine {
  key: string;
  listing: Listing;
  quantity: number;
  label: string;
  unitPriceInr: number;
  lineTotalInr: number;
}

export interface CartSummary {
  lines: CartLine[];
  itemCount: number;
  subtotalInr: number;
  /** Demo only. Real tax and shipping require data we do not have. */
  note: string;
}

export type RequestStatus = "draft" | "submitted" | "reviewing" | "matched" | "closed";

export type RequestKind = "service" | "general" | "brief";

export interface RequestRecord {
  id: string;
  kind: RequestKind;
  listingSlug: string | null;
  listingTitle: string;
  categorySlug: CategorySlug;
  cityId: string;
  status: RequestStatus;
  createdAt: ISODateString;
  /** Free text is kept in memory only and is never written to storage. */
  note?: string;
}

export type ApplicationStatus = "draft" | "pending" | "approved" | "rejected";

export interface PartnerApplication {
  id: string;
  businessName: string;
  categorySlug: CategorySlug;
  cityId: string;
  area: string;
  businessType: "sole-trader" | "studio" | "shop" | "kitchen" | "agency";
  stage: number;
  status: ApplicationStatus;
  submittedAt: ISODateString | null;
  reviewNote: string | null;
}

export type DemoRole = "customer" | "business" | "admin";

export interface UserProfile {
  id: string;
  displayName: string;
  role: DemoRole;
  cityId: string;
  theme: "light" | "dark" | "system";
}

/* ------------------------------------------------------------------ */
/* Moderation                                                          */
/* ------------------------------------------------------------------ */

export type ModerationAction = "submit" | "approve" | "reject" | "archive" | "restore" | "resubmit";

export interface ModerationEvent {
  id: string;
  entityType: "listing" | "application" | "request";
  entityId: string;
  entityLabel: string;
  action: ModerationAction;
  reason: string | null;
  actor: "partner" | "admin" | "system";
  at: ISODateString;
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

export type SortKey = "relevance" | "price-asc" | "price-desc" | "rating" | "newest";

export interface SearchFilters {
  q: string;
  categorySlug: CategorySlug | null;
  cityId: string | null;
  kind: ListingKind | null;
  priceMin: number | null;
  priceMax: number | null;
  ratingMin: number | null;
  availability: Availability | null;
  sort: SortKey;
  page: number;
  pageSize: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

/* ------------------------------------------------------------------ */
/* Repositories (interfaces only — mock implementations live in repo/)  */
/* ------------------------------------------------------------------ */

export interface Result<T> {
  ok: boolean;
  data: T | null;
  error: { code: string; message: string } | null;
}

export interface ListingRepository {
  list(filters: SearchFilters): Promise<Result<Paginated<Listing>>>;
  bySlug(slug: string): Promise<Result<Listing>>;
  byCategory(slug: CategorySlug, limit?: number): Promise<Result<Listing[]>>;
  featured(limit?: number): Promise<Result<Listing[]>>;
}
