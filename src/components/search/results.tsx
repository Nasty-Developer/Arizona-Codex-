"use client";

import Link from "next/link";
import { Grid2X2, List, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { cityById } from "@/lib/fixtures/cities";
import { categoryName } from "@/lib/fixtures/categories";
import { formatPriceWithUnit } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { AvailabilityPill } from "@/components/ui/badge";
import { ListingCard, listingHref } from "@/components/listings/listing-card";
import { SaveButton } from "@/components/listings/save-button";
import { SchematicTile } from "@/components/listings/schematic";

export function ResultsGrid({ items }: { items: Listing[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((listing) => (
        <li key={listing.id}>
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}

export function ResultsList({ items }: { items: Listing[] }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {items.map((listing) => (
        <li key={listing.id} className="relative flex gap-4 p-4 transition-colors hover:bg-surface-2/60">
          <div className="w-24 shrink-0 sm:w-32">
            <SchematicTile schematic={listing.schematic} ratio="1/1" label={listing.title} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-ink-muted uppercase">
              {categoryName(listing.categorySlug)}
            </p>
            <h3 className="mt-0.5 truncate text-[15px] font-semibold text-ink">
              <Link href={listingHref(listing)} className="after:absolute after:inset-0">
                {listing.title}
              </Link>
            </h3>
            <p className="mt-0.5 line-clamp-1 text-[13px] text-ink-muted">{listing.tagline}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-muted">
              <span>{formatPriceWithUnit(listing.priceInr, listing.priceUnit)}</span>
              <span>
                {listing.area}, {cityById(listing.cityId).name}
              </span>
              {listing.rating ? (
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3 fill-current" aria-hidden="true" />
                  {listing.rating.value.toFixed(1)} sample
                </span>
              ) : null}
              <AvailabilityPill availability={listing.availability} />
            </div>
          </div>
          <div className="shrink-0">
            <SaveButton listingId={listing.id} title={listing.title} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ViewToggle({ view, onChange }: { view: "grid" | "list"; onChange: (view: "grid" | "list") => void }) {
  return (
    <div role="group" aria-label="Result layout" className="inline-flex rounded-full border border-line bg-surface-2 p-0.5">
      {(["grid", "list"] as const).map((option) => {
        const Icon = option === "grid" ? Grid2X2 : List;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={view === option}
            aria-label={`${option} layout`}
            onClick={() => onChange(option)}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-full transition-colors",
              view === option ? "bg-surface text-ink shadow-e1" : "text-ink-muted hover:text-ink",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
