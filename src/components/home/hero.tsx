"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { cityById } from "@/lib/fixtures/cities";
import { formatPriceWithUnit } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import { SearchField } from "@/components/layout/search-field";
import { LocationPicker } from "@/components/layout/location-picker";
import { AssistantPanel } from "@/components/assistant/assistant-panel";
import { CategoryIcon } from "@/components/listings/category-icon";
import { SchematicTile } from "@/components/listings/schematic";
import { listingHref } from "@/components/listings/listing-card";
import type { Listing } from "@/lib/types";

export type HeroCategory = { slug: string; name: string; icon: string };

export type HeroProps = {
  /** Live listings from the API, used for the preview strip. */
  preview: Listing[];
  categories: HeroCategory[];
  stats: { listings: number; categories: number; cities: number };
};

function PreviewCard({ listing, className }: { listing: Listing; className?: string }) {
  return (
    <Link
      href={listingHref(listing)}
      className={`group block overflow-hidden rounded-2xl border border-line bg-surface p-2.5 text-left shadow-e2 transition-transform duration-300 hover:-translate-y-1 ${className ?? ""}`}
    >
      <div className="overflow-hidden rounded-xl">
        <SchematicTile schematic={listing.schematic} label={listing.title} ratio="16/9" />
      </div>
      <div className="px-1.5 pb-1 pt-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
          {listing.area} · {cityById(listing.cityId).name}
        </p>
        <div className="mt-1 flex items-start justify-between gap-3">
          <h2 className="text-[14px] font-semibold leading-snug text-ink">{listing.title}</h2>
          <span className="mt-0.5 shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
            {formatPriceWithUnit(listing.priceInr, listing.priceUnit)}
          </span>
        </div>
        {listing.rating ? (
          <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] text-ink-muted">
            <Star className="size-3 fill-current" aria-hidden="true" />
            {listing.rating.value.toFixed(1)}
            <span className="text-ink-muted">({listing.rating.count} sample)</span>
          </p>
        ) : null}
      </div>
    </Link>
  );
}

export function Hero({ preview, categories: categoryChips, stats }: HeroProps) {
  const { recentSearches, clearRecentSearches, cityId, hydrated } = useDemo();
  const [assistantOpen, setAssistantOpen] = useState(false);
  const city = cityById(cityId);
  const statItems = [
    { value: `${stats.listings}`, label: "live listings" },
    { value: `${stats.categories}`, label: "categories" },
    { value: `${stats.cities}`, label: "cities" },
  ];

  return (
    <section className="relative overflow-hidden border-b border-line">
      {/* Soft brand wash, no grid: two wide pools of accent light. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(58% 52% at 50% -6%, color-mix(in srgb, var(--accent) 18%, transparent) 0%, transparent 64%), radial-gradient(42% 46% at 88% 4%, color-mix(in srgb, var(--brand-steel) 16%, transparent) 0%, transparent 62%)",
        }}
      />

      <div className="container-page relative flex flex-col justify-center py-14 text-center sm:py-16 lg:min-h-[78vh] lg:py-20">
        <div className="mx-auto w-full max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-[12px] font-medium text-ink-soft backdrop-blur">
            <span className="dot-live size-1.5 rounded-full bg-success" aria-hidden="true" />
            {hydrated ? `Browsing ${city.name}` : "Choose a demo city"}
            <span className="text-ink-muted">· live catalogue</span>
          </p>

          <h1 className="mx-auto mt-6 max-w-3xl text-[clamp(2.2rem,5.6vw,4.2rem)] font-extrabold leading-[0.98] text-ink">
            Everything you need.
            <span className="text-gradient block">One place.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-[15.5px] leading-relaxed text-ink-muted sm:text-base">
            Local shops, kitchens, services, freelancers and mobility in one coherent product. Search once, compare
            plainly, and always know what is real.
          </p>
        </div>

        {/* The search bar sits dead centre of the page, horizontally and vertically. */}
        <div className="mx-auto mt-8 w-full max-w-2xl">
          <SearchField
            placeholder="Try “AC repair”, “thali”, “brand designer”"
            className="[&_input]:h-14 [&_input]:rounded-2xl [&_input]:pl-11 [&_input]:pr-32 [&_input]:text-base [&_input]:shadow-e1 [&_button]:top-2 [&_button]:right-2 [&_button]:h-10 [&_button]:px-5"
          />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <LocationPicker />
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-sm font-medium text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              Ask the assistant preview
            </button>
          </div>
          <p className="mt-2.5 text-[12px] text-ink-muted">
            Location is manual. {hydrated ? `Currently showing ${city.name} demo listings.` : "Choose a demo city to narrow results."}
            <span className="hidden sm:inline">
              {" "}
              · Press{" "}
              <kbd className="rounded border border-line bg-surface-2 px-1 py-px font-mono text-[10.5px] text-ink-soft">/</kbd> to
              search from anywhere
            </span>
          </p>

          {recentSearches.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Recent</span>
              {recentSearches.map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
                >
                  {term}
                </Link>
              ))}
              <button
                type="button"
                onClick={clearRecentSearches}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[12px] text-ink-muted hover:text-ink"
              >
                <Trash2 className="size-3" aria-hidden="true" />
                Clear
              </button>
            </div>
          ) : null}
        </div>

        <dl className="mx-auto mt-9 flex w-full max-w-lg items-stretch justify-center divide-x divide-line">
          {statItems.map((stat) => (
            <div key={stat.label} className="flex-1 px-4">
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block text-[1.6rem] font-extrabold leading-none tracking-tight text-ink">{stat.value}</span>
                <span className="mt-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="container-page relative pb-12">
        <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Browse a category
        </p>
        <ul className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2">
          {categoryChips.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/category/${category.slug}`}
                className="group inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-[13px] font-medium text-ink-soft transition-all hover:border-line-strong hover:bg-surface-2 hover:text-ink"
              >
                <CategoryIcon name={category.icon} className="size-3.5 text-ink-muted transition-colors group-hover:text-accent" />
                {category.name}
                <ArrowRight className="size-3 -translate-x-0.5 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-70" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

        {/* A restrained preview strip: real demo cards, slightly rotated for character. */}
        <ul className="mt-12 hidden gap-5 md:grid md:grid-cols-3">
          {preview.map((listing, index) => (
            <li key={listing.id} className={index === 1 ? "md:-translate-y-3" : ""}>
              <PreviewCard
                listing={listing}
                className={index === 0 ? "md:rotate-[-1.1deg]" : index === 2 ? "md:rotate-[1.2deg]" : ""}
              />
            </li>
          ))}
        </ul>
        <p className="mt-5 hidden text-center text-[11px] text-ink-muted md:block">
          Sample listings, sample prices. Nothing here can be ordered or paid for.
        </p>
      </div>

      <AssistantPanel open={assistantOpen} onOpenChange={setAssistantOpen} />
    </section>
  );
}
