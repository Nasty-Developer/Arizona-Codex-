"use client";

import Link from "next/link";

import { SearchX, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { CATEGORIES, categoryName } from "@/lib/fixtures/categories";
import { cityById } from "@/lib/fixtures/cities";
import { activeFilterCount, categoryFacets, filterListings, parseFilters, serializeFilters } from "@/lib/search";
import { useDemo } from "@/lib/store/demo-store";
import type { SearchFilters } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { DemoTag } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { AssistantPanel } from "@/components/assistant/assistant-panel";
import { SearchField } from "@/components/layout/search-field";
import { FilterPanel, SORTS } from "./filters";
import { ResultsGrid, ResultsList, ViewToggle } from "./results";

function paramsFromQuery(query: string): Record<string, string> {
  const record: Record<string, string> = {};
  new URLSearchParams(query).forEach((value, key) => {
    record[key] = value;
  });
  return record;
}

export function SearchView({
  mode = "search",
  initialParams = {},
}: {
  mode?: "search" | "discover";
  /**
   * Filter values parsed on the server so the first paint already contains the
   * result grid. Reading them here instead of with useSearchParams avoids a
   * Suspense bailout that would push the footer down after hydration.
   */
  initialParams?: Record<string, string>;
}) {
  const [params, setParams] = useState<Record<string, string>>(initialParams);
  const { allListings, cityId, createRequest } = useDemo();
  const { announce } = useToast();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const filters = useMemo<SearchFilters>(
    () => parseFilters(params, { cityId: mode === "discover" ? cityId : null }),
    [params, cityId, mode],
  );

  /* Keep the URL and the filter state in sync for back/forward navigation. */
  useEffect(() => {
    const onPop = () => setParams(paramsFromQuery(window.location.search));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const [queryInput, setQueryInput] = useState(filters.q);

  useEffect(() => {
    setQueryInput(filters.q);
  }, [filters.q]);

  const go = (next: SearchFilters) => {
    const qs = serializeFilters(next);
    setParams(paramsFromQuery(qs));
    window.history.replaceState(null, "", `/${mode}${qs}`);
  };

  const apply = (patch: Partial<SearchFilters>, options: { keepPage?: boolean } = {}) => {
    const next: SearchFilters = { ...filters, ...patch };
    if (!options.keepPage && patch.page === undefined) next.page = 1;
    go(next);
  };

  /* Debounced query sync: typing never blocks the UI and never hits a network. */
  useEffect(() => {
    if (queryInput === filters.q) return;
    const timer = window.setTimeout(() => {
      apply({ q: queryInput });
    }, 280);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryInput]);

  const results = useMemo(() => filterListings(allListings, filters), [allListings, filters]);
  const facets = useMemo(() => categoryFacets(allListings, filters), [allListings, filters]);
  const visible = results.slice(0, filters.page * filters.pageSize);
  const hasMore = visible.length < results.length;
  const activeCount = activeFilterCount(filters);
  const city = cityById(filters.cityId ?? cityId);

  const chips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (filters.q) chips.push({ key: "q", label: `“${filters.q}”`, clear: () => apply({ q: "" }) });
  if (filters.categorySlug) chips.push({ key: "cat", label: categoryName(filters.categorySlug), clear: () => apply({ categorySlug: null }) });
  if (filters.cityId) chips.push({ key: "city", label: city.name, clear: () => apply({ cityId: null }) });
  if (filters.kind) chips.push({ key: "kind", label: filters.kind, clear: () => apply({ kind: null }) });
  if (filters.priceMin !== null || filters.priceMax !== null)
    chips.push({
      key: "price",
      label: `₹${filters.priceMin ?? 0}–${filters.priceMax ?? "any"}`,
      clear: () => apply({ priceMin: null, priceMax: null }),
    });
  if (filters.ratingMin !== null) chips.push({ key: "rating", label: `${filters.ratingMin}+ sample rating`, clear: () => apply({ ratingMin: null }) });
  if (filters.availability) chips.push({ key: "avail", label: filters.availability, clear: () => apply({ availability: null }) });

  return (
    <div className="container-page py-8">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink sm:text-[2rem]">
            {mode === "discover" ? "Discover" : "Search"}
          </h1>
          <DemoTag label="Fixture results" />
        </div>
        <p className="max-w-2xl text-[13.5px] leading-relaxed text-ink-muted">
          {mode === "discover"
            ? "Everything in the demo catalogue, filtered locally. Defaults to your selected city."
            : "One query across products, businesses, food, services and freelancers."}
        </p>
      </div>

      <div className="mt-5">
        <SearchField initialQuery={filters.q} onSearched={() => announce("Search applied")} />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr] [&>*]:min-w-0">
        <aside aria-label="Search filters" className="hidden lg:block">
          <div className="sticky top-36 rounded-2xl border border-line bg-surface p-4 shadow-e1">
            <FilterPanel filters={filters} onChange={(patch) => apply(patch)} onReset={() => go(parseFilters({}, { cityId: null }))} />
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p aria-live="polite" className="text-sm text-ink-soft">
              <span className="text-[17px] font-extrabold tracking-tight text-ink">{results.length}</span>{" "}
              demo {results.length === 1 ? "result" : "results"}
              {filters.cityId ? ` in ${city.name}` : ""}
              <span className="ml-2 hidden text-[11.5px] text-ink-muted sm:inline">Prices and ratings are synthetic</span>
            </p>

            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                Filters{activeCount > 0 ? ` (${activeCount})` : ""}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAssistantOpen(true)}
                aria-label="Open the search assistant"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline" aria-hidden="true">
                  Assistant
                </span>
              </Button>
              <label className="sr-only" htmlFor="sort-select">
                Sort results
              </label>
              <select
                id="sort-select"
                value={filters.sort}
                onChange={(event) => apply({ sort: event.target.value as SearchFilters["sort"] })}
                className="h-9 max-w-full rounded-full border border-line bg-surface px-3 text-[13px] text-ink-soft"
              >
                {SORTS.map((sort) => (
                  <option key={sort.value} value={sort.value}>
                    {sort.label}
                  </option>
                ))}
              </select>
              <ViewToggle view={view} onChange={setView} />
            </div>
          </div>

          <nav aria-label="Filter by category" className="no-scrollbar mt-3 -mx-1 overflow-x-auto pb-1">
            <ul className="flex items-center gap-1">
              <li>
                <button
                  type="button"
                  aria-pressed={!filters.categorySlug}
                  onClick={() => apply({ categorySlug: null })}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full px-3 text-[13px] whitespace-nowrap transition-colors",
                    !filters.categorySlug ? "bg-ink text-canvas" : "border border-line text-ink-soft hover:text-ink",
                  )}
                >
                  All
                </button>
              </li>
              {CATEGORIES.filter((category) => (facets[category.slug] ?? 0) > 0 || filters.categorySlug === category.slug).map((category) => (
                <li key={category.slug}>
                  <button
                    type="button"
                    aria-pressed={filters.categorySlug === category.slug}
                    onClick={() => apply({ categorySlug: category.slug })}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 rounded-full px-3 text-[13px] whitespace-nowrap transition-colors",
                      filters.categorySlug === category.slug ? "bg-ink text-canvas" : "border border-line text-ink-soft hover:text-ink",
                    )}
                  >
                    {category.name}
                    <span className="text-[11px] opacity-70">{facets[category.slug] ?? 0}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {chips.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[12px] text-ink-soft transition-colors hover:text-ink"
                >
                  {chip.label}
                  <X className="size-3" aria-hidden="true" />
                  <span className="sr-only">Remove filter</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => go(parseFilters({}, { cityId: null }))}
                className="text-[12px] font-medium text-accent underline-offset-2 hover:underline"
              >
                Clear all
              </button>
            </div>
          ) : null}

          <div className="mt-5">
            <h2 className="sr-only">{mode === "discover" ? "Discovery results" : "Search results"}</h2>
            {results.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No demo listings match those filters"
                body="Try widening the price range, switching city, or clearing the category. You can also send a sample request so the gap is recorded in the admin demo queue."
                action={
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <Button variant="secondary" onClick={() => go(parseFilters({}, { cityId: null }))}>
                      Reset filters
                    </Button>
                    <Button
                      onClick={() => {
                        createRequest({
                          kind: "general",
                          listingSlug: null,
                          listingTitle: filters.q ? `Request: ${filters.q}` : "Request for a missing listing",
                          categorySlug: filters.categorySlug ?? "home-services",
                        });
                        announce("Sample request created. Find it under Requests.");
                      }}
                    >
                      Send a sample request
                    </Button>
                  </div>
                }
              />
            ) : view === "grid" ? (
              <ResultsGrid items={visible} />
            ) : (
              <ResultsList items={visible} />
            )}
          </div>

          {hasMore ? (
            <div className="mt-6 flex justify-center">
              <Button variant="outline" onClick={() => apply({ page: filters.page + 1 }, { keepPage: true })}>
                Load more results
              </Button>
            </div>
          ) : results.length > 0 ? (
            <p className="mt-6 text-center text-[12px] text-ink-muted">
              End of demo results. {results.length} of {results.length} shown.
            </p>
          ) : null}

          <p className="mt-6 text-center text-[12px] text-ink-muted">
            Looking for something specific?{" "}
            <Link href="/help" className="font-medium text-accent underline-offset-2 hover:underline">
              Ask for help
            </Link>
          </p>
        </div>
      </div>

      <Dialog open={filtersOpen} onOpenChange={setFiltersOpen} title="Filters" description="All filtering happens locally on demo fixtures.">
        <FilterPanel
          filters={filters}
          onChange={(patch) => apply(patch)}
          onReset={() => {
            go(parseFilters({}, { cityId: null }));
            setFiltersOpen(false);
          }}
        />
        <div className="mt-5 flex justify-end">
          <Button onClick={() => setFiltersOpen(false)}>Show {results.length} results</Button>
        </div>
      </Dialog>

      <AssistantPanel open={assistantOpen} onOpenChange={setAssistantOpen} />
    </div>
  );
}
