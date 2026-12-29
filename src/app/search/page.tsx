import type { Metadata } from "next";
import { CatalogView } from "@/components/search/catalog-view";
import { categories, searchCatalogue, type SearchQuery } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Search",
  description: "Search businesses, products and services across every Arizona category.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function normalize(params: SearchParams): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first.length > 0) out[key] = first;
  }
  return out;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = normalize(await searchParams);
  const query: SearchQuery = {
    q: params.q,
    category: params.category,
    city: params.city,
    kind: params.kind === "product" || params.kind === "service" ? params.kind : undefined,
    sort: (params.sort as SearchQuery["sort"]) ?? "relevance",
    page: params.page ? Number(params.page) : 1,
    page_size: 12,
  };

  const [data, categoryList] = await Promise.all([searchCatalogue(query), categories()]);

  return (
    <CatalogView
      mode="search"
      query={params.q ?? ""}
      data={data}
      categories={categoryList}
      activeCategory={params.category}
      sort={params.sort ?? "relevance"}
      basePath="/search"
      searchParams={params}
    />
  );
}
