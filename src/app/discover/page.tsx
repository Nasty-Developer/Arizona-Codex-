import type { Metadata } from "next";
import { CatalogView } from "@/components/search/catalog-view";
import { categories, searchCatalogue } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Discover",
  description: "Browse every approved business on the Arizona marketplace.",
};

import { catalogueQuery, normalizeSearchParams } from "@/lib/search-navigation";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = normalizeSearchParams(await searchParams);
  const query = catalogueQuery(params);

  const [data, categoryList] = await Promise.all([searchCatalogue(query), categories()]);

  return (
    <CatalogView
      mode="discover"
      query={params.q ?? ""}
      data={data}
      categories={categoryList}
      activeCategory={params.category}
      sort={params.sort ?? "relevance"}
      basePath="/discover"
      searchParams={params}
    />
  );
}
