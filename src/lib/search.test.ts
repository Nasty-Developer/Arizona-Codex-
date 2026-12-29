import { describe, expect, it } from "vitest";
import { LISTINGS } from "@/lib/fixtures/listings";
import {
  activeFilterCount,
  categoryFacets,
  DEFAULT_FILTERS,
  expandTokens,
  filterListings,
  parseFilters,
  scoreListing,
  searchListings,
  serializeFilters,
  suggest,
  tokenize,
} from "@/lib/search";
import type { SearchFilters } from "@/lib/types";

const base: SearchFilters = { ...DEFAULT_FILTERS };

describe("tokenize and synonyms", () => {
  it("lowercases and splits on punctuation", () => {
    expect(tokenize("AC-Repair, near me!")).toEqual(["ac", "repair", "near", "me"]);
  });

  it("expands known local terms", () => {
    const tokens = expandTokens(["ac"]);
    expect(tokens).toContain("air conditioner");
    expect(tokens).toContain("cooling");
  });

  it("stems simple plurals", () => {
    expect(expandTokens(["designers"])).toContain("designer");
  });
});

describe("filterListings", () => {
  it("matches case-insensitively across title and tags", () => {
    const results = filterListings(LISTINGS, { ...base, q: "MERIDIAN" });
    expect(results.map((l) => l.slug)).toContain("meridian-cooling");
  });

  it("uses synonyms so 'aircon' finds cooling work", () => {
    const results = filterListings(LISTINGS, { ...base, q: "aircon" });
    expect(results.some((l) => l.categorySlug === "repairs")).toBe(true);
  });

  it("filters by category, city and kind together", () => {
    const results = filterListings(LISTINGS, {
      ...base,
      categorySlug: "shopping",
      cityId: "mumbai",
      kind: "product",
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((l) => l.categorySlug === "shopping" && l.cityId === "mumbai" && l.kind === "product")).toBe(true);
  });

  it("applies price bounds inclusively", () => {
    const results = filterListings(LISTINGS, { ...base, priceMin: 1000, priceMax: 2000 });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((l) => l.priceInr !== null && l.priceInr >= 1000 && l.priceInr <= 2000)).toBe(true);
  });

  it("excludes listings without a price when a price filter is active", () => {
    const results = filterListings(LISTINGS, { ...base, priceMax: 500 });
    expect(results.every((l) => l.priceInr !== null)).toBe(true);
  });

  it("filters on the sample rating threshold", () => {
    const results = filterListings(LISTINGS, { ...base, ratingMin: 4.6 });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((l) => (l.rating?.value ?? 0) >= 4.6)).toBe(true);
  });

  it("never returns a non-approved listing", () => {
    const draft = { ...LISTINGS[0]!, slug: "draft-one", status: "draft" as const };
    const results = filterListings([draft, ...LISTINGS], { ...base });
    expect(results.some((l) => l.slug === "draft-one")).toBe(false);
  });

  it("sorts by price ascending and descending", () => {
    const asc = filterListings(LISTINGS, { ...base, sort: "price-asc" });
    const prices = asc.map((l) => l.priceInr ?? Number.MAX_SAFE_INTEGER);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);

    const desc = filterListings(LISTINGS, { ...base, sort: "price-desc" });
    const descPrices = desc.map((l) => l.priceInr ?? -1);
    expect([...descPrices].sort((a, b) => b - a)).toEqual(descPrices);
  });

  it("ranks title matches above description matches for relevance", () => {
    const cooling = LISTINGS.find((l) => l.slug === "meridian-cooling")!;
    const other = LISTINGS.find((l) => l.slug === "third-wave-tiffin")!;
    expect(scoreListing(cooling, "cooling")).toBeGreaterThan(scoreListing(other, "cooling"));
  });
});

describe("pagination", () => {
  it("reports a total and a hasMore flag", () => {
    const page = searchListings(LISTINGS, { ...base, pageSize: 5, page: 1 });
    expect(page.items).toHaveLength(5);
    expect(page.total).toBeGreaterThan(5);
    expect(page.hasMore).toBe(true);
  });

  it("returns an empty page past the end", () => {
    const page = searchListings(LISTINGS, { ...base, pageSize: 5, page: 999 });
    expect(page.items).toHaveLength(0);
    expect(page.hasMore).toBe(false);
  });
});

describe("facets and chips", () => {
  it("counts categories for the current query", () => {
    const facets = categoryFacets(LISTINGS, { ...base, q: "designer" });
    expect(Object.keys(facets).length).toBeGreaterThan(0);
  });

  it("counts active filters", () => {
    expect(activeFilterCount(base)).toBe(0);
    expect(activeFilterCount({ ...base, categorySlug: "food", cityId: "mumbai", ratingMin: 4 })).toBe(3);
    expect(activeFilterCount({ ...base, priceMin: 10, priceMax: 20 })).toBe(1);
  });
});

describe("URL round trip", () => {
  it("parses and serialises filters without loss", () => {
    const filters: SearchFilters = {
      ...base,
      q: "ac repair",
      categorySlug: "repairs",
      cityId: "mumbai",
      kind: "service",
      priceMin: 500,
      priceMax: 2500,
      ratingMin: 4,
      availability: "available",
      sort: "price-asc",
      page: 2,
    };
    const qs = serializeFilters(filters);
    const raw: Record<string, string> = {};
    new URLSearchParams(qs).forEach((value, key) => {
      raw[key] = value;
    });
    const parsed = parseFilters(raw);
    expect(parsed).toEqual(filters);
  });

  it("ignores invalid sort and availability values", () => {
    const parsed = parseFilters({ sort: "nonsense", availability: "maybe", page: "-4" });
    expect(parsed.sort).toBe("relevance");
    expect(parsed.availability).toBeNull();
    expect(parsed.page).toBe(1);
  });

  it("produces an empty query string for defaults", () => {
    expect(serializeFilters(base)).toBe("");
  });
});

describe("suggestions", () => {
  it("suggests matching titles and tags", () => {
    const suggestions = suggest(LISTINGS, "clean");
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.some((s) => s.toLowerCase().includes("clean"))).toBe(true);
  });

  it("returns nothing for a single character", () => {
    expect(suggest(LISTINGS, "a")).toEqual([]);
  });
});
