import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/search/catalog-view";
import { categories, searchCatalogue, type SearchQuery } from "@/lib/data/catalog";

type SearchParams = Record<string, string | string[] | undefined>;

function normalize(params: SearchParams): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first.length > 0) out[key] = first;
  }
  return out;
}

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
  const query = normalize(await searchParams);
  const [list, data] = await Promise.all([categories(), searchCatalogue({ category: slug, page_size: 12, sort: (query.sort ?? "relevance") as SearchQuery["sort"] })]);
  const category = list.find((item) => item.slug === slug);
  if (!category) notFound();

  return (
    <CatalogView
      mode="discover"
      query=""
      data={data}
      categories={list}
      activeCategory={slug}
      sort={query.sort ?? "relevance"}
      basePath={`/category/${slug}`}
      searchParams={query}
    />
  );
}
