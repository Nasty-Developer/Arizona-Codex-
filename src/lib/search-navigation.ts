import type { SearchQuery } from "@/lib/data/catalog";

export const SORT_VALUES = ["relevance", "rating", "price_asc", "price_desc", "distance", "newest"] as const;

export function searchHref(query: string, city?: string, category?: string): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (city) params.set("city", city);
  if (category) params.set("category", category);
  const search = params.toString();
  return search ? `/search?${search}` : "/search";
}

export function categoryHref(slug: string, city?: string): string {
  return `/category/${encodeURIComponent(slug)}${city ? `?city=${encodeURIComponent(city)}` : ""}`;
}

export function normalizeSearchParams(input: Record<string, string | string[] | undefined>): Record<string, string> {
  const output: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first.length) output[key] = first;
  }
  return output;
}

function numeric(value?: string): number | undefined {
  if (value === undefined || !value.trim()) return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

export function catalogueQuery(params: Record<string, string>, category?: string): SearchQuery {
  const min = numeric(params.price_min);
  const max = numeric(params.price_max);
  const page = numeric(params.page);
  const rating = numeric(params.rating_min);
  return {
    q: params.q,
    category: category ?? params.category,
    city: params.city || undefined,
    kind: params.kind === "product" || params.kind === "service" ? params.kind : undefined,
    sort: SORT_VALUES.find(value => value === params.sort) ?? "relevance",
    page: page && Number.isInteger(page) ? Math.max(1, page) : 1,
    page_size: 12,
    price_min: min,
    price_max: min !== undefined && max !== undefined && max < min ? undefined : max,
    rating_min: rating !== undefined && rating <= 5 ? rating : undefined,
  };
}
