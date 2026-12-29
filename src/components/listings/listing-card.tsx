import Link from "next/link";
import { MapPin, Star, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { cityById } from "@/lib/fixtures/cities";
import { categoryName } from "@/lib/fixtures/categories";
import { formatPriceWithUnit } from "@/lib/format";
import type { Listing, ListingKind } from "@/lib/types";
import { CategoryPhoto } from "./category-photo";
import { SaveButton } from "./save-button";

export const DETAIL_PATH: Record<ListingKind, string> = {
  product: "/product", business: "/business", service: "/service", restaurant: "/restaurant", freelancer: "/freelancer",
};

export function listingHref(listing: Listing): string {
  return `${DETAIL_PATH[listing.kind]}/${listing.slug}`;
}

export function ListingCard({ listing, className, eager = false }: { listing: Listing; className?: string; eager?: boolean }) {
  const city = cityById(listing.cityId);
  return (
    <article className={cn("group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-line-strong focus-within:border-accent", className)}>
      <div className="relative">
        <Link href={listingHref(listing)} aria-label={`View ${listing.title}`} prefetch={false} tabIndex={-1}>
          <CategoryPhoto slug={listing.categorySlug} listingSlug={listing.slug} eager={eager} />
        </Link>
        <div className="absolute right-2 top-2"><SaveButton listingId={listing.id} title={listing.title} className="size-8 shadow-e1 sm:size-10" /></div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="text-[11px] font-medium text-ink-muted sm:text-xs">{categoryName(listing.categorySlug)}</span>
          {listing.isSample ? <span className="text-[11px] font-semibold text-warning">Sample listing</span> : listing.rating ? (
            <span className="inline-flex items-center gap-1 text-xs text-ink-soft"><Star className="size-3.5 text-warning fill-current" aria-hidden="true" />{listing.rating.value.toFixed(1)} ({listing.rating.count})</span>
          ) : null}
        </div>
        <h3 className="text-sm font-semibold leading-snug text-ink sm:text-base">
          <Link href={listingHref(listing)} className="hover:text-accent hover:underline underline-offset-4" prefetch={false}>{listing.title}</Link>
        </h3>
        <p className="hidden text-[13px] sm:line-clamp-2 leading-relaxed text-ink-muted">{listing.tagline}</p>
        <p className="flex items-center gap-1 text-xs text-ink-muted"><MapPin className="size-3.5 shrink-0" aria-hidden="true" /><span className="min-w-0">{listing.area ? `${listing.area}, ` : ""}{city.name}</span></p>
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-line pt-3">
          <div className="min-w-0">
            {listing.isSample ? <p className="text-[11px] text-ink-muted">Sample price</p> : null}
            <span className="text-xs font-semibold leading-snug text-ink sm:text-sm">{formatPriceWithUnit(listing.priceInr, listing.priceUnit)}</span>
          </div>
          <Link href={listingHref(listing)} aria-label={`Details for ${listing.title}`} prefetch={false} className="grid size-7 shrink-0 place-items-center sm:size-9 rounded-lg border border-line text-accent hover:bg-accent-soft"><ArrowUpRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  );
}
