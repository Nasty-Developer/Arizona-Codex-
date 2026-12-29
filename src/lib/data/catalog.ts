import { unstable_cache } from "next/cache";
import type { BusinessCard } from "@/lib/api/types";
import { call } from "@/lib/api/types";
import { isSampleBusiness } from "@/lib/catalogue-provenance";
import type { Availability, CategorySlug, Listing, ListingKind, PriceUnit } from "@/lib/types";

/**
 * Server-side catalogue reads.
 *
 * Everything here comes from the live API. Cards are adapted into the existing
 * `Listing` contract so the design system keeps rendering the same components.
 */

export type SearchQuery = {
  q?: string;
  category?: string;
  city?: string;
  kind?: "product" | "service";
  sort?: "relevance" | "rating" | "price_asc" | "price_desc" | "distance" | "newest";
  page?: number;
  page_size?: number;
  price_min?: number;
  price_max?: number;
  rating_min?: number;
  lat?: number;
  lng?: number;
  radius_km?: number;
};

export type SearchResponse = {
  total: number;
  page: number;
  page_size: number;
  page_count: number;
  results: BusinessCard[];
  facets: Record<string, number>;
  query: string;
};

const UNIT_MAP: Array<[RegExp, PriceUnit]> = [
  [/visit|session|call-out|service/i, "visit"],
  [/hour/i, "hour"],
  [/project|event|week|month/i, "project"],
  [/person/i, "person"],
  [/plate|thali|loaf/i, "plate"],
];

function toPriceUnit(unit: string): PriceUnit {
  for (const [pattern, value] of UNIT_MAP) if (pattern.test(unit)) return value;
  return "item";
}

function glyphFor(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function kindFor(card: BusinessCard): ListingKind {
  return card.offering_kind === "product" ? "product" : "service";
}

/** Adapt an API card to the UI's Listing contract. */
export function toListing(card: BusinessCard): Listing {
  const availability: Availability = card.offering_count > 0 ? "available" : "limited";
  return {
    id: card.id,
    slug: card.slug,
    kind: kindFor(card),
    title: card.name,
    tagline: card.description,
    categorySlug: card.category_slug as CategorySlug,
    cityId: card.city_id,
    area: card.area,
    priceInr: card.price_from_inr,
    priceMaxInr: null,
    priceUnit: card.price_unit ? toPriceUnit(card.price_unit) : null,
    rating: card.rating_count > 0 ? { value: card.rating_avg, count: card.rating_count } : null,
    availability,
    tags: [],
    description: card.description,
    highlights: [],
    schematic: { tint: [card.tint?.[0] ?? "#1B3358", card.tint?.[1] ?? "#2E5480"], glyph: glyphFor(card.name) },
    status: "approved",
    featured: false,
    isSample: isSampleBusiness(card),
    businessSlug: card.slug,
    createdAt: "",
  };
}

const EMPTY_SEARCH: SearchResponse = { total: 0, page: 1, page_size: 12, page_count: 1, results: [], facets: {}, query: "" };

/**
 * Public catalogue reads are cached at the edge for a short window. The managed
 * backend allows 70 entity reads per minute per app, so caching is not a nicety
 * here: it is what keeps ordinary browsing inside that budget.
 */
const cachedSearch = unstable_cache(
  async (payload: Record<string, unknown>) => {
    const result = await call<SearchResponse>("catalog.search", payload);
    return result.ok ? result.data : null;
  },
  ["catalog-search-v1"],
  { revalidate: 30 },
);

export async function searchCatalogue(params: SearchQuery): Promise<SearchResponse> {
  const payload: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") payload[key] = value;
  }
  const data = await cachedSearch(payload);
  return data ?? { ...EMPTY_SEARCH, query: params.q ?? "" };
}

const cachedFeatured = unstable_cache(
  async () => {
    const result = await call<{ results: BusinessCard[] }>("catalog.featured");
    return result.ok ? result.data.results : [];
  },
  ["catalog-featured-v1"],
  { revalidate: 60 },
);

export async function featuredListings(limit = 12): Promise<Listing[]> {
  const results = await cachedFeatured();
  return results.slice(0, limit).map(toListing);
}

export type ApiCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  tint: string[];
  business_count: number;
};

const cachedCategories = unstable_cache(
  async () => {
    const result = await call<{ categories: ApiCategory[] }>("catalog.categories");
    return result.ok ? result.data.categories : [];
  },
  ["catalog-categories-v1"],
  { revalidate: 60 },
);

export async function categories(): Promise<ApiCategory[]> {
  return cachedCategories();
}

export type BusinessDetail = {
  business: BusinessCard & {
    address: string;
    hours: Array<{ day: string; label: string }>;
    service_areas: string[];
    photo_urls: string[];
    verification_level: string;
    description: string;
    owner_user_id: string;
  };
  offerings: Array<{
    id: string;
    kind: "product" | "service";
    name: string;
    slug: string;
    description: string;
    price_inr: number;
    price_unit: string;
    duration_min: number | null;
    photos: string[];
  }>;
  reviews: Array<{
    id: string;
    rating: number;
    title: string;
    body: string;
    author: string;
    verified_booking: boolean;
    created_date: string;
  }>;
  related: BusinessCard[];
};

/**
 * Misses throw so they are never cached: a listing that is approved mid-window
 * must appear immediately rather than waiting for the revalidate to expire.
 */
const cachedBusiness = unstable_cache(
  async (slug: string) => {
    const result = await call<BusinessDetail>("catalog.business", { slug });
    if (!result.ok) throw new Error(`business:${result.code}`);
    return result.data;
  },
  ["catalog-business-v1"],
  { revalidate: 45 },
);

export async function businessDetail(slug: string): Promise<BusinessDetail | null> {
  try {
    return await cachedBusiness(slug);
  } catch {
    return null;
  }
}
