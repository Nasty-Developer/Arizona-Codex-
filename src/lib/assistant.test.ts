import { describe, expect, it } from "vitest";
import { answer, matchIntent } from "@/lib/assistant";
import { LISTINGS } from "@/lib/fixtures/listings";

describe("assistant preview", () => {
  it("matches an AC repair prompt to repairs", () => {
    expect(matchIntent("Find AC repair in my area")?.categorySlug).toBe("repairs");
  });

  it("matches a designer prompt to creative freelancers", () => {
    const intent = matchIntent("Find a designer for a small business");
    expect(intent?.categorySlug).toBe("creative");
    expect(intent?.kind).toBe("freelancer");
  });

  it("returns fixture results for a matched prompt", () => {
    const result = answer("Find AC repair in my area", LISTINGS, "mumbai");
    expect(result.matched).toBe(true);
    expect(result.results.length).toBeGreaterThan(0);
    expect(result.results.every((listing) => listing.categorySlug === "repairs")).toBe(true);
  });

  it("reports no match and offers a fallback category", () => {
    const result = answer("book a helicopter to the moon", LISTINGS, "mumbai");
    expect(result.matched).toBe(false);
    expect(result.results).toEqual([]);
    expect(result.fallbackCategory).toBeTruthy();
  });
});
