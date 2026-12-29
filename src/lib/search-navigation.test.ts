import { describe, expect, it } from "vitest";
import { catalogueQuery, categoryHref, normalizeSearchParams, searchHref } from "./search-navigation";

describe("frontend search navigation", () => {
  it("encodes the query and city without changing the search route", () => {
    expect(searchHref(" AC repair & cooling ", "mumbai")).toBe("/search?q=AC+repair+%26+cooling&city=mumbai");
  });
  it("allows empty search and category suggestions", () => {
    expect(searchHref("")).toBe("/search");
    expect(categoryHref("home-services", "pune")).toBe("/category/home-services?city=pune");
  });
  it("keeps category routes authoritative and applies filters/page", () => {
    expect(catalogueQuery({ category: "food", city: "mumbai", price_min: "100", price_max: "500", page: "2", kind: "service", sort: "price_asc" }, "repairs")).toMatchObject({ category: "repairs", city: "mumbai", price_min: 100, price_max: 500, page: 2, kind: "service", sort: "price_asc" });
  });
  it("normalizes repeated params and avoids invalid numbers", () => {
    expect(normalizeSearchParams({ q: ["first", "second"], city: "mumbai", empty: "" })).toEqual({ q: "first", city: "mumbai" });
    expect(catalogueQuery({ page: "-2", price_min: "NaN", price_max: "-1", rating_min: "7", sort: "invalid", kind: "invalid" })).toMatchObject({ page: 1, price_min: undefined, price_max: undefined, rating_min: undefined, sort: "relevance", kind: undefined });
  });
  it("keeps zero price and rejects reversed maximums", () => {
    expect(catalogueQuery({ price_min: "0", price_max: "500" })).toMatchObject({ price_min: 0, price_max: 500 });
    expect(catalogueQuery({ price_min: "100", price_max: "2" }).price_max).toBeUndefined();
  });
});
