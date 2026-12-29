import type { Availability, Listing, Paginated, SearchFilters, SortKey } from "@/lib/types";

/**
 * Deterministic fixture filtering. Pure functions only: no network, no fake
 * latency. Kept separate from React so it can be unit tested directly.
 */

export const DEFAULT_PAGE_SIZE = 9;

export const DEFAULT_FILTERS: SearchFilters = {
  q: "",
  categorySlug: null,
  cityId: null,
  kind: null,
  priceMin: null,
  priceMax: null,
  ratingMin: null,
  availability: null,
  sort: "relevance",
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
};

/** Query expansion for common local-language and colloquial terms. */
const SYNONYMS: Record<string, string[]> = {
  ac: ["air conditioner", "cooling", "aircon", "split"],
  aircon: ["ac", "cooling"],
  cooling: ["ac", "air conditioner"],
  fridge: ["refrigerator", "appliance"],
  refrigerator: ["fridge"],
  tv: ["television", "appliance"],
  cleaner: ["cleaning", "home services", "deep clean"],
  cleaning: ["cleaner", "home services"],
  plumber: ["plumbing", "leak", "pipe"],
  electrician: ["electrical", "wiring", "repairs"],
  designer: ["design", "branding", "identity", "creative"],
  developer: ["frontend", "react", "web", "build"],
  dev: ["developer", "frontend"],
  copywriter: ["copy", "writing", "content"],
  photographer: ["photography", "studio", "product"],
  tutor: ["tutoring", "classes", "learning", "maths"],
  food: ["restaurant", "kitchen", "thali", "menu"],
  veg: ["vegetarian", "vegetarian food"],
  shoes: ["footwear", "trainers", "running"],
  lamp: ["lighting", "light"],
  cab: ["ride", "taxi", "mobility"],
  auto: ["rickshaw", "mobility"],
};

export function tokenize(q: string): string[] {
  return q
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 0);
}

export function expandTokens(tokens: string[]): string[] {
  const out = new Set<string>();
  for (const token of tokens) {
    out.add(token);
    for (const extra of SYNONYMS[token] ?? []) {
      out.add(extra);
    }
    // light stemming so "designers" matches "designer"
    if (token.length > 4 && token.endsWith("s")) out.add(token.slice(0, -1));
  }
  return [...out];
}

function haystack(listing: Listing): string {
  return [
    listing.title,
    listing.tagline,
    listing.description,
    listing.area,
    listing.categorySlug,
    listing.kind,
    ...listing.tags,
    ...listing.highlights,
  ]
    .join(" ")
    .toLowerCase();
}

export function scoreListing(listing: Listing, query: string): number {
  const tokens = tokenize(query);
  if (tokens.length === 0) return 0;
  const expanded = expandTokens(tokens);
  const hay = haystack(listing);
  const title = listing.title.toLowerCase();
  const tags = listing.tags.join(" ").toLowerCase();
  let score = 0;
  for (const token of expanded) {
    if (!hay.includes(token)) continue;
    score += 1;
    if (title.includes(token)) score += 3;
    if (tags.includes(token)) score += 2;
    if (listing.categorySlug.includes(token)) score += 1;
  }
  return score;
}

export function matchesFilters(listing: Listing, filters: SearchFilters): boolean {
  if (listing.status !== "approved") return false;
  if (filters.categorySlug && listing.categorySlug !== filters.categorySlug) return false;
  if (filters.cityId && listing.cityId !== filters.cityId) return false;
  if (filters.kind && listing.kind !== filters.kind) return false;
  if (filters.availability && listing.availability !== filters.availability) return false;
  if (filters.ratingMin !== null) {
    if (!listing.rating || listing.rating.value < filters.ratingMin) return false;
  }
  if (filters.priceMin !== null && (listing.priceInr === null || listing.priceInr < filters.priceMin)) {
    return false;
  }
  if (filters.priceMax !== null && (listing.priceInr === null || listing.priceInr > filters.priceMax)) {
    return false;
  }
  const query = filters.q.trim();
  if (query.length > 0 && scoreListing(listing, query) === 0) return false;
  return true;
}

const SORTERS: Record<SortKey, (a: Listing, b: Listing) => number> = {
  relevance: (a, b) => Number(b.featured) - Number(a.featured) || (b.rating?.value ?? 0) - (a.rating?.value ?? 0),
  "price-asc": (a, b) => (a.priceInr ?? Number.MAX_SAFE_INTEGER) - (b.priceInr ?? Number.MAX_SAFE_INTEGER),
  "price-desc": (a, b) => (b.priceInr ?? -1) - (a.priceInr ?? -1),
  rating: (a, b) => (b.rating?.value ?? 0) - (a.rating?.value ?? 0),
  newest: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
};

export function filterListings(listings: Listing[], filters: SearchFilters): Listing[] {
  const matched = listings.filter((l) => matchesFilters(l, filters));
  const query = filters.q.trim();
  if (filters.sort === "relevance" && query.length > 0) {
    return matched.sort((a, b) => scoreListing(b, query) - scoreListing(a, query) || SORTERS.relevance(a, b));
  }
  return matched.sort(SORTERS[filters.sort]);
}

export function paginate(listings: Listing[], filters: SearchFilters): Paginated<Listing> {
  const pageSize = filters.pageSize > 0 ? filters.pageSize : DEFAULT_PAGE_SIZE;
  const page = Math.max(1, filters.page);
  const start = (page - 1) * pageSize;
  const items = listings.slice(start, start + pageSize);
  return { items, total: listings.length, page, pageSize, hasMore: start + items.length < listings.length };
}

export function searchListings(listings: Listing[], filters: SearchFilters): Paginated<Listing> {
  return paginate(filterListings(listings, filters), filters);
}

/** Category facet counts for the result tabs, computed on the query-matched set. */
export function categoryFacets(listings: Listing[], filters: SearchFilters): Record<string, number> {
  const base = filters.q.trim() ? listings.filter((l) => matchesFilters({ ...l }, { ...filters, categorySlug: null })) : listings.filter((l) => l.status === "approved");
  const counts: Record<string, number> = {};
  for (const listing of base) {
    if (filters.cityId && listing.cityId !== filters.cityId) continue;
    counts[listing.categorySlug] = (counts[listing.categorySlug] ?? 0) + 1;
  }
  return counts;
}

export function activeFilterCount(filters: SearchFilters): number {
  let count = 0;
  if (filters.categorySlug) count += 1;
  if (filters.cityId) count += 1;
  if (filters.kind) count += 1;
  if (filters.priceMin !== null || filters.priceMax !== null) count += 1;
  if (filters.ratingMin !== null) count += 1;
  if (filters.availability) count += 1;
  return count;
}

const VALID_SORTS: SortKey[] = ["relevance", "price-asc", "price-desc", "rating", "newest"];
const VALID_AVAILABILITY: Availability[] = ["available", "limited", "unavailable"];

function num(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export type RawParams = Record<string, string | string[] | undefined>;

function first(params: RawParams, key: string): string | null {
  const value = params[key];
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export function parseFilters(params: RawParams, defaults: Partial<SearchFilters> = {}): SearchFilters {
  const sortRaw = first(params, "sort");
  const availRaw = first(params, "availability");
  const page = num(first(params, "page"));
  const pageSize = num(first(params, "pageSize"));
  return {
    q: first(params, "q") ?? defaults.q ?? "",
    categorySlug: (first(params, "category") as SearchFilters["categorySlug"]) ?? defaults.categorySlug ?? null,
    cityId: first(params, "city") ?? defaults.cityId ?? null,
    kind: (first(params, "kind") as SearchFilters["kind"]) ?? defaults.kind ?? null,
    priceMin: num(first(params, "priceMin")) ?? defaults.priceMin ?? null,
    priceMax: num(first(params, "priceMax")) ?? defaults.priceMax ?? null,
    ratingMin: num(first(params, "ratingMin")) ?? defaults.ratingMin ?? null,
    availability:
      availRaw && (VALID_AVAILABILITY as string[]).includes(availRaw)
        ? (availRaw as Availability)
        : defaults.availability ?? null,
    sort: sortRaw && (VALID_SORTS as string[]).includes(sortRaw) ? (sortRaw as SortKey) : defaults.sort ?? "relevance",
    page: page && page > 0 ? Math.floor(page) : 1,
    pageSize: pageSize && pageSize > 0 ? Math.min(48, Math.floor(pageSize)) : defaults.pageSize ?? DEFAULT_PAGE_SIZE,
  };
}

export function serializeFilters(filters: SearchFilters): string {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.categorySlug) params.set("category", filters.categorySlug);
  if (filters.cityId) params.set("city", filters.cityId);
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.priceMin !== null) params.set("priceMin", String(filters.priceMin));
  if (filters.priceMax !== null) params.set("priceMax", String(filters.priceMax));
  if (filters.ratingMin !== null) params.set("ratingMin", String(filters.ratingMin));
  if (filters.availability) params.set("availability", filters.availability);
  if (filters.sort !== "relevance") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** Suggestions for the search box: local fixture titles plus category names. */
export function suggest(listings: Listing[], query: string, limit = 6): string[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const listing of listings) {
    if (out.length >= limit) break;
    if (listing.status !== "approved") continue;
    const title = listing.title;
    const key = title.toLowerCase();
    if (key.includes(q) && !seen.has(key)) {
      seen.add(key);
      out.push(title);
    }
  }
  for (const listing of listings) {
    if (out.length >= limit) break;
    for (const tag of listing.tags) {
      if (tag.toLowerCase().includes(q) && !seen.has(tag.toLowerCase())) {
        seen.add(tag.toLowerCase());
        out.push(tag);
      }
    }
  }
  return out;
}
