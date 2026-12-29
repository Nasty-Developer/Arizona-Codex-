import type { Metadata } from "next";
import { CatalogView } from "@/components/search/catalog-view";
import { categories, searchCatalogue, type SearchQuery } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Discover",
  description: "Browse every approved business on the Arizona marketplace.",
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

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = normalize(await searchParams);
  const query: SearchQuery = {
    q: params.q,
    category: params.category,
    city: params.city,
    kind: params.kind === "product" || params.kind === "service" ? params.kind : undefined,
    sort: (params.sort as SearchQuery["sort"]) ?? "relevance",
    page: params.page ? Number(params.page) : 1,
    page_size: 12,
    price_min: params.price_min ? Number(params.price_min) : undefined,
    price_max: params.price_max ? Number(params.price_max) : undefined,
    rating_min: params.rating_min ? Number(params.rating_min) : undefined,
  };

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
