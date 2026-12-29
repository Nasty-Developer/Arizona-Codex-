import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Route inventory smoke test.
 *
 * Playwright is not part of Phase 1, so the cheapest useful guard is to assert
 * that every route in the documented inventory has a page file on disk. This
 * catches a broken link before deployment.
 */
const ROUTES = [
  "/",
  "/discover",
  "/search",
  "/categories",
  "/category/[slug]",
  "/business/[slug]",
  "/product/[slug]",
  "/service/[slug]",
  "/restaurant/[slug]",
  "/freelancer/[slug]",
  "/mobility",
  "/help",
  "/about",
  "/privacy",
  "/terms",
  "/account",
  "/saved",
  "/cart",
  "/orders",
  "/requests",
  "/messages",
  "/settings",
  "/partner",
  "/partner/register",
  "/partner/dashboard",
  "/partner/listings",
  "/partner/requests",
  "/partner/settings",
  "/admin",
  "/admin/applications",
  "/admin/listings",
  "/admin/requests",
  "/admin/reports",
];

describe("route inventory", () => {
  it.each(ROUTES)("has a page file for %s", (route) => {
    const file = route === "/" ? "src/app/page.tsx" : `src/app${route}/page.tsx`;
    expect(existsSync(path.resolve(process.cwd(), file))).toBe(true);
  });

  it("has a custom not-found page", () => {
    expect(existsSync(path.resolve(process.cwd(), "src/app/not-found.tsx"))).toBe(true);
  });

  it("has an error boundary", () => {
    expect(existsSync(path.resolve(process.cwd(), "src/app/error.tsx"))).toBe(true);
  });

  it("has a loading boundary", () => {
    expect(existsSync(path.resolve(process.cwd(), "src/app/loading.tsx"))).toBe(true);
  });
});
