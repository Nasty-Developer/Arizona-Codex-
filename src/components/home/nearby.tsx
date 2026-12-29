"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { useMemo } from "react";
import { cityById } from "@/lib/fixtures/cities";
import { useDemo } from "@/lib/store/demo-store";
import { ListingCard } from "@/components/listings/listing-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";

export function NearbyListings() {
  const { allListings, cityId, hydrated } = useDemo();
  const city = cityById(cityId);
  const items = useMemo(
    () => allListings.filter((l) => l.status === "approved" && l.cityId === cityId).slice(0, 6),
    [allListings, cityId],
  );

  return (
    <section aria-labelledby="nearby-heading" className="container-page py-14 lg:py-16">
      <SectionHeading
        eyebrow="Nearby discovery"
        title={hydrated ? `Around ${city.name}` : "Around your city"}
        description={`Selected demo city: ${city.name}. Sample areas: ${city.areas.slice(0, 3).join(", ")}.`}
        action={
          <Link
            href={`/search?city=${cityId}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-4 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <MapPin className="size-3.5" aria-hidden="true" />
            See all in {city.name}
          </Link>
        }
      />
      <div className="mt-6">
        {items.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No demo listings in this city yet"
            body="Try another sample city from the location picker. Arizona never asks for device location, so switching is manual."
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
            {items.map((listing) => (
              <li key={listing.id}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
