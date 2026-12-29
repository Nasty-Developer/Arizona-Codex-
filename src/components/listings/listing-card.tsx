import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { cityById } from "@/lib/fixtures/cities";
import { categoryName } from "@/lib/fixtures/categories";
import { formatPriceWithUnit } from "@/lib/format";
import type { Listing, ListingKind } from "@/lib/types";
import { AvailabilityPill } from "@/components/ui/badge";
import { SchematicTile } from "./schematic";
import { SaveButton } from "./save-button";

export const DETAIL_PATH: Record<ListingKind, string> = {
  product: "/product",
  business: "/business",
  service: "/service",
  restaurant: "/restaurant",
  freelancer: "/freelancer",
};

export function listingHref(listing: Listing): string {
  return `${DETAIL_PATH[listing.kind]}/${listing.slug}`;
}

export function ListingCard({ listing, className }: { listing: Listing; className?: string }) {
  const city = cityById(listing.cityId);
  return (
    <article
      className={cn(
        "card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-e1 hover:border-line-strong",
        className,
      )}
    >
      <div className="relative overflow-hidden">
        <div className="transition-transform duration-[420ms] ease-out group-hover:scale-[1.035]">
          <SchematicTile schematic={listing.schematic} label={listing.title} />
          <div aria-hidden="true" className="tile-sheen pointer-events-none absolute inset-0" />
        </div>
        <div className="absolute right-2.5 top-2.5">
          <SaveButton listingId={listing.id} title={listing.title} />
        </div>
        {listing.featured ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-midnight/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-platinum backdrop-blur">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.13em] text-ink-muted">
            {categoryName(listing.categorySlug)}
            {listing.isSample ? (
              <span className="rounded-full border border-line px-1.5 py-0.5 text-[9.5px] font-medium tracking-[0.06em] text-ink-muted">
                Sample
              </span>
            ) : null}
          </p>
          {listing.rating ? (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-ink-soft"
              title="Sample rating, not a real review score"
            >
              <Star className="size-3 fill-current" aria-hidden="true" />
              {listing.rating.value.toFixed(1)}
            </span>
          ) : null}
        </div>

        <h3 className="text-[15px] font-semibold leading-snug text-ink">
          <Link href={listingHref(listing)} className="after:absolute after:inset-0 focus-visible:outline-none">
            {listing.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-[12.5px] leading-relaxed text-ink-muted">{listing.tagline}</p>

        <div className="mt-auto flex flex-col gap-2.5 pt-3">
          <div className="flex items-baseline justify-between gap-2 border-t border-line pt-2.5">
            <span className="text-[15px] font-bold tracking-tight text-ink">
              {formatPriceWithUnit(listing.priceInr, listing.priceUnit)}
            </span>
            {listing.rating ? (
              <span className="text-[11px] text-ink-muted">{listing.rating.count} sample reviews</span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11.5px] text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3 shrink-0" aria-hidden="true" />
              {listing.area}, {city.name}
            </span>
            <AvailabilityPill availability={listing.availability} />
          </div>
        </div>
      </div>
    </article>
  );
}
