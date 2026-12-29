import { BUSINESS_BY_SLUG, FREELANCER_BY_SLUG, menuSections, reviewsFor, variantsFor } from "@/lib/fixtures/extras";
import { LISTINGS } from "@/lib/fixtures/listings";
import type { DetailShellProps } from "@/components/listings/detail-shell";
import type { Listing } from "@/lib/types";

/** Assembles every fixture collection a detail page needs for one listing. */
export function detailProps(listing: Listing): DetailShellProps {
  const related = LISTINGS.filter(
    (candidate) =>
      candidate.slug !== listing.slug && candidate.categorySlug === listing.categorySlug && candidate.status === "approved",
  ).slice(0, 4);

  const menu = listing.kind === "restaurant" ? menuSections(listing.slug) : undefined;
  const variants = listing.kind === "product" ? variantsFor(listing.slug) : undefined;
  const freelancer = listing.kind === "freelancer" ? FREELANCER_BY_SLUG.get(listing.slug) : undefined;
  const business = listing.businessSlug ? BUSINESS_BY_SLUG.get(listing.businessSlug) : undefined;

  return {
    listing,
    reviews: reviewsFor(listing.slug),
    related,
    menu,
    variants,
    freelancer,
    business,
  };
}
