import Link from "next/link";
import { PackageSearch, SlidersHorizontal } from "lucide-react";
import type { ApiCategory, SearchResponse } from "@/lib/data/catalog";
import { toListing } from "@/lib/data/catalog";
import { CITIES } from "@/lib/fixtures/cities";
import { ListingCard } from "@/components/listings/listing-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SortSelect } from "@/components/search/sort-select";
import { CategoryIcon } from "@/components/listings/category-icon";
import { cn } from "@/lib/cn";

type Props = { mode: "discover" | "search"; query: string; data: SearchResponse; categories: ApiCategory[]; activeCategory?: string; sort: string; basePath: string; searchParams: Record<string, string> };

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
  const active = categories.find(category => category.slug === activeCategory);
  const categoryRoute = basePath.startsWith("/category/");
  const inputStyle = "mt-1 h-10 w-full min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink";
  const clearHref = mode === "search" && query ? buildHref("/search", {}, { q: query }) : categoryRoute ? basePath : "/discover";
  function filterCategory(slug: string | null) {
    return categoryRoute
      ? buildHref(slug ? `/category/${slug}` : "/discover", searchParams, { category: null })
      : buildHref(basePath, searchParams, { category: slug });
  }

  return (
    <div className="container-page py-6 sm:py-8">
      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-2 text-xs text-ink-muted"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true">/</span><span>{active?.name ?? (mode === "search" ? "Search" : "Discover")}</span></nav>
      <h1 className="break-words text-2xl font-bold leading-tight text-ink sm:text-3xl">{mode === "search" && query ? `Results for “${query}”` : active ? active.name : mode === "search" ? "Search the marketplace" : "Discover businesses"}</h1>
      {active ? <p className="mt-1 text-sm text-ink-muted">{active.description}</p> : null}
      <nav aria-label="Filter by category" className="mt-5 overflow-x-auto pb-2">
        <ul className="flex gap-2">
          <li><Link href={filterCategory(null)} aria-current={!activeCategory ? "page" : undefined} className={cn("inline-flex min-h-10 items-center rounded-lg border px-3 text-sm font-medium", !activeCategory ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface text-ink-soft")}>All</Link></li>
          {categories.map(category => <li key={category.slug}><Link href={filterCategory(category.slug)} aria-current={category.slug === activeCategory ? "page" : undefined} className={cn("inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm font-medium hover:border-accent", category.slug === activeCategory ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface text-ink-soft")} prefetch={false}><CategoryIcon name={category.icon} className="size-4 shrink-0" />{category.name}</Link></li>)}
        </ul>
      </nav>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside aria-label="Listing filters" className="rounded-xl border border-line bg-surface p-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><SlidersHorizontal className="size-4" aria-hidden="true" /> Filters</h2>
          <form action={basePath} method="get" className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {query ? <input type="hidden" name="q" value={query} /> : null}
            {activeCategory && !categoryRoute ? <input type="hidden" name="category" value={activeCategory} /> : null}
            {sort !== "relevance" ? <input type="hidden" name="sort" value={sort} /> : null}
            {searchParams.rating_min ? <input type="hidden" name="rating_min" value={searchParams.rating_min} /> : null}
            <label className="text-xs font-semibold text-ink-soft">City<select name="city" defaultValue={searchParams.city ?? ""} className={inputStyle}><option value="">All cities</option>{CITIES.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}</select></label>
            <label className="text-xs font-semibold text-ink-soft">Listing type<select name="kind" defaultValue={searchParams.kind ?? ""} className={inputStyle}><option value="">All types</option><option value="product">Products</option><option value="service">Services</option></select></label>
            <label className="text-xs font-semibold text-ink-soft">Minimum price (₹)<input type="number" inputMode="numeric" name="price_min" min="0" defaultValue={searchParams.price_min ?? ""} placeholder="Any" className={inputStyle} /></label>
            <label className="text-xs font-semibold text-ink-soft">Maximum price (₹)<input type="number" inputMode="numeric" name="price_max" min="0" defaultValue={searchParams.price_max ?? ""} placeholder="Any" className={inputStyle} /></label>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-1"><button type="submit" className="min-h-10 flex-1 rounded-lg bg-accent px-3 text-sm font-semibold text-accent-ink">Apply</button><Link href={clearHref} className="flex min-h-10 items-center rounded-lg border border-line px-3 text-sm font-medium text-ink-soft">Clear</Link></div>
          </form>
        </aside>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div><p role="status" className="text-sm font-semibold text-ink">{data.total} {data.total === 1 ? "listing" : "listings"}</p>{results.some(item => item.isSample) ? <p className="mt-1 text-xs text-ink-muted">Includes labelled sample listings.</p> : null}</div>
            <SortSelect value={sort} />
          </div>
          {results.length === 0 ? (
            <div className="mt-4"><EmptyState icon={PackageSearch} title="No matching listings" body="Try another search, city or category. You can also clear your filters and browse all listings." action={<Link href={clearHref} className="mt-2 inline-flex h-10 items-center rounded-lg border border-line px-4 text-sm font-medium text-accent">Clear filters</Link>} /></div>
          ) : <ul className="mt-4 grid gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3">{results.map((listing, index) => <li key={listing.id} className="min-w-0"><ListingCard listing={listing} eager={index < 3} /></li>)}</ul>}
          {data.page_count > 1 ? <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">{Array.from({ length: data.page_count }, (_, index) => index + 1).map(page => {
            const params = new URLSearchParams(searchParams); if (page === 1) params.delete("page"); else params.set("page", String(page)); const qs = params.toString();
            return <Link key={page} href={qs ? `${basePath}?${qs}` : basePath} aria-current={page === data.page ? "page" : undefined} className={cn("inline-flex size-10 items-center justify-center rounded-lg border text-sm font-medium", page === data.page ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface text-ink-soft")}>{page}</Link>;
          })}</nav> : null}
        </div>
      </div>
    </div>
  );
}
