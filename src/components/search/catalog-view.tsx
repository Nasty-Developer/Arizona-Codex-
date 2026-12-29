import Link from "next/link";
import { PackageSearch, SlidersHorizontal } from "lucide-react";
import type { ApiCategory, SearchResponse } from "@/lib/data/catalog";
import { toListing } from "@/lib/data/catalog";
import { ListingCard } from "@/components/listings/listing-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SortSelect } from "@/components/search/sort-select";
import { DemoTag } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

/**
 * Server-rendered catalogue browser. Every number on this page comes from the
 * API: total hits, facet counts, pagination and the cards themselves.
 */

type Props = {
  mode: "discover" | "search";
  query: string;
  data: SearchResponse;
  categories: ApiCategory[];
  activeCategory?: string;
  sort: string;
  basePath: string;
  searchParams: Record<string, string>;
};

function buildHref(basePath: string, params: Record<string, string>, patch: Record<string, string | null>): string {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
  }
  next.delete("page");
  const qs = next.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function CatalogView({ mode, query, data, categories, activeCategory, sort, basePath, searchParams }: Props) {
  const results = data.results.map(toListing);
  const active = categories.find((category) => category.slug === activeCategory);

  return (
    <div className="container-page py-8">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink sm:text-[2rem]">
            {mode === "search" && query ? `Results for “${query}”` : active ? active.name : mode === "search" ? "Search" : "Discover"}
          </h1>
          <DemoTag label="Live catalogue" />
        </div>
        <p className="max-w-2xl text-[13.5px] leading-relaxed text-ink-muted">
          {active
            ? active.description
            : "Approved businesses from the marketplace database. Prices are set by each business; ratings come from completed bookings."}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <p aria-live="polite" className="text-sm text-ink-soft">
          <span className="text-[17px] font-extrabold tracking-tight text-ink">{data.total}</span>{" "}
          {data.total === 1 ? "business" : "businesses"}
          {query ? <span className="text-ink-muted"> matching your search</span> : null}
        </p>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-[12px] text-ink-muted sm:inline-flex">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            {Object.keys(data.facets).length} categories
          </span>
          <SortSelect value={sort} />
        </div>
      </div>

      <nav aria-label="Filter by category" className="no-scrollbar mt-4 -mx-1 overflow-x-auto pb-1">
        <ul className="flex items-center gap-1.5 px-1">
          <li>
            <Link
              href={buildHref(basePath, searchParams, { category: null })}
              className={cn(
                "inline-flex h-8 items-center rounded-full px-3 text-[13px] whitespace-nowrap transition-colors",
                !activeCategory ? "bg-ink text-canvas" : "border border-line text-ink-soft hover:text-ink",
              )}
            >
              All
            </Link>
          </li>
          {categories
            .filter((category) => (data.facets[category.slug] ?? 0) > 0 || category.slug === activeCategory)
            .map((category) => (
              <li key={category.slug}>
                <Link
                  href={buildHref(basePath, searchParams, { category: category.slug })}
                  aria-current={category.slug === activeCategory ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] whitespace-nowrap transition-colors",
                    category.slug === activeCategory ? "bg-ink text-canvas" : "border border-line text-ink-soft hover:text-ink",
                  )}
                >
                  {category.name}
                  <span className="text-[11px] opacity-70">{data.facets[category.slug] ?? 0}</span>
                </Link>
              </li>
            ))}
        </ul>
      </nav>

      <div className="mt-6">
        {results.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No businesses match that yet"
            body="Try a shorter search, another category, or clear the filters. New businesses appear here as soon as an administrator approves them."
            action={
              <Link
                href={basePath}
                className="mt-2 inline-flex h-10 items-center rounded-full border border-line px-4 text-[13px] font-medium text-ink-soft hover:text-ink"
              >
                Clear filters
              </Link>
            }
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
            {results.map((listing) => (
              <li key={listing.id}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {data.page_count > 1 ? (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: data.page_count }, (_, index) => index + 1).map((page) => {
            const params = new URLSearchParams(searchParams);
            if (page === 1) params.delete("page");
            else params.set("page", String(page));
            const qs = params.toString();
            return (
              <Link
                key={page}
                href={qs ? `${basePath}?${qs}` : basePath}
                aria-current={page === data.page ? "page" : undefined}
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-full text-[13px] font-medium transition-colors",
                  page === data.page ? "bg-ink text-canvas" : "border border-line text-ink-soft hover:text-ink",
                )}
              >
                {page}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}
