import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/search/catalog-view";
import { categories, searchCatalogue } from "@/lib/data/catalog";

import { catalogueQuery, normalizeSearchParams } from "@/lib/search-navigation";

type SearchParams = Record<string, string | string[] | undefined>;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const list = await categories();
  const category = list.find((item) => item.slug === slug);
  if (!category) return { title: "Category" };
  return { title: category.name, description: category.description };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { slug } = await params;
  const query = normalizeSearchParams(await searchParams);
  const [list, data] = await Promise.all([categories(), searchCatalogue(catalogueQuery(query, slug))]);
  const category = list.find((item) => item.slug === slug);
  if (!category) notFound();

  return (
    <CatalogView
      mode="discover"
      query={query.q ?? ""}
      data={data}
      categories={list}
      activeCategory={slug}
      sort={query.sort ?? "relevance"}
      basePath={`/category/${slug}`}
      searchParams={query}
    />
  );
}
