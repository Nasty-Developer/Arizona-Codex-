import { LISTINGS } from "@/lib/fixtures/listings";
import { filterListings, paginate, searchListings } from "@/lib/search";
import type { CategorySlug, Listing, ListingRepository, Paginated, Result, SearchFilters } from "@/lib/types";

/**
 * Mock implementation of ListingRepository.
 *
 * Every method returns a Promise so a real HTTP client can drop in later with
 * the same signature. There is deliberately no artificial network delay: the
 * only loading state in the UI is an explicit, labelled demo state.
 */

function ok<T>(data: T): Result<T> {
  return { ok: true, data, error: null };
}

function fail<T>(code: string, message: string): Result<T> {
  return { ok: false, data: null, error: { code, message } };
}

export function createMockListingRepository(source: Listing[] = LISTINGS): ListingRepository {
  return {
    async list(filters: SearchFilters): Promise<Result<Paginated<Listing>>> {
      try {
        return ok(searchListings(source, filters));
      } catch {
        return fail("LIST_FAILED", "Could not load demo listings.");
      }
    },
    async bySlug(slug: string): Promise<Result<Listing>> {
      const found = source.find((l) => l.slug === slug);
      if (!found) return fail("NOT_FOUND", "That listing is not in the demo data.");
      return ok(found);
    },
    async byCategory(slug: CategorySlug, limit = 12): Promise<Result<Listing[]>> {
      const items = filterListings(source, { ...emptyFilters(), categorySlug: slug }).slice(0, limit);
      return ok(items);
    },
    async featured(limit = 6): Promise<Result<Listing[]>> {
      const items = source.filter((l) => l.featured && l.status === "approved").slice(0, limit);
      return ok(items);
    },
  };
}

export function emptyFilters(): SearchFilters {
  return {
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
    pageSize: 9,
  };
}

export const listingRepository: ListingRepository = createMockListingRepository();

/** Synchronous helper used by server components that only need a page slice. */
export function pageOf(listings: Listing[], filters: SearchFilters): Paginated<Listing> {
  return paginate(filterListings(listings, filters), filters);
}
