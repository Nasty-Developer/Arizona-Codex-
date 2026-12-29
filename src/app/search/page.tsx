import type { Metadata } from "next";
import { CatalogView } from "@/components/search/catalog-view";
import { categories, searchCatalogue } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Search",
  description: "Search businesses, products and services across every Arizona category.",
};

import { catalogueQuery, normalizeSearchParams } from "@/lib/search-navigation";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = normalizeSearchParams(await searchParams);
  const query = catalogueQuery(params);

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
