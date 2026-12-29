import { describe, expect, it } from "vitest";
import { PHOTO_SOURCES, marketplacePhoto } from "./marketplace-photos";
import { CATEGORIES } from "./fixtures/categories";
import { existsSync } from "node:fs";
import { join } from "node:path";

describe("marketplace stock photography", () => {
  it("covers every existing major category with a distinct local asset", () => {
    const keys = CATEGORIES.map(category => marketplacePhoto(category.slug)?.key);
    expect(keys.every(Boolean)).toBe(true);
    expect(new Set(keys).size).toBe(CATEGORIES.length);
  });
  it("uses distinct appropriate photos for nearby listings in the same category", () => {
    expect(marketplacePhoto("food", "anayas-tiffin")?.key).toBe("anayas-tiffin");
    expect(marketplacePhoto("food", "marina-bakehouse")?.key).toBe("marina-bakehouse");
    expect(marketplacePhoto("food", "anayas-tiffin")?.listingSpecific).toBe(true);
  });
  it("uses category fallback and never interpolates arbitrary record slugs into asset URLs", () => {
    expect(marketplacePhoto("food", "../../outside")?.key).toBe("food");
    expect(marketplacePhoto("unknown", "constructor")).toBeNull();
  });
  it("has unique licensed sources and all responsive files for every known asset", () => {
    const sources = Object.values(PHOTO_SOURCES);
    expect(new Set(sources).size).toBe(sources.length);
    for (const [key, source] of Object.entries(PHOTO_SOURCES)) {
      expect(source).toMatch(/^https:\/\/www\.pexels\.com\/photo\//);
      for (const width of [320, 480, 800]) expect(existsSync(join(process.cwd(), "public", "marketplace-photos", "v1", `${key}-${width}.webp`))).toBe(true);
    }
  });
});
