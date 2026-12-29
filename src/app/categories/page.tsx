import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/data/catalog";
import { CategoryIcon } from "@/components/listings/category-icon";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Categories",
  description: "Every live category on Arizona, with real listing counts.",
};

export default async function CategoriesPage() {
  const list = await categories();

  return (
    <div className="container-page py-10">
      <SectionHeading
        as="h1"
        eyebrow="Browse"
        title="Every category, one taxonomy"
        description="Counts are live: they show approved businesses only, read from the database."
      />

      <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((category) => (
          <li key={category.slug}>
            <Link
              href={`/category/${category.slug}`}
              className="card-lift group flex h-full items-start gap-3 rounded-2xl border border-line bg-surface p-4 hover:border-line-strong"
            >
              <span
                className="grid size-11 shrink-0 place-items-center rounded-xl text-white"
                style={{ backgroundImage: `linear-gradient(150deg, ${category.tint[0] ?? "#1B3358"}, ${category.tint[1] ?? "#2E5480"})` }}
              >
                <CategoryIcon name={category.icon} className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-[14.5px] font-semibold text-ink">
                  {category.name}
                  <ArrowUpRight className="size-3.5 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-relaxed text-ink-muted">{category.description}</span>
                <span className="mt-1.5 block text-[11.5px] font-medium text-ink-soft">
                  {category.business_count} {category.business_count === 1 ? "business" : "businesses"}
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
