import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/data/catalog";
import { CategoryPhoto } from "@/components/listings/category-photo";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse the Arizona category directory.",
};

export default async function CategoriesPage() {
  const list = await categories();

  return (
    <div className="container-page py-10">
      <SectionHeading
        as="h1"
        title="Explore categories"
        description="Browse services and businesses by category. Stock images are illustrative; counts include sample listings."
      />

      <ul className="mt-7 grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {list.map((category) => (
          <li key={category.slug}>
            <Link
              href={`/category/${category.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface hover:border-accent"
            >
              <CategoryPhoto slug={category.slug} variant="directory" />
              <span className="min-w-0 flex-1 p-3 sm:p-4">
                <span className="flex items-center gap-1 text-[14.5px] font-semibold text-ink">
                  {category.name}
                  <ArrowUpRight className="size-4 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
                <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">{category.description}</span>
                <span className="mt-1.5 block text-[13px] font-medium text-ink-soft">
                  {category.business_count} {category.business_count === 1 ? "listing" : "listings"}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {list.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line-strong bg-surface/60 p-8 text-center text-[13.5px] text-ink-muted">
          No categories yet.
        </p>
      ) : null}
    </div>
  );
}
