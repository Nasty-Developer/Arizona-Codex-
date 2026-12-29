"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { SearchField } from "@/components/layout/search-field";
import { LocationPicker } from "@/components/layout/location-picker";
import { CategoryPhoto } from "@/components/listings/category-photo";
import { useDemo } from "@/lib/store/demo-store";
import { categoryHref } from "@/lib/search-navigation";

const AssistantPanel = dynamic(() => import("@/components/assistant/assistant-panel").then(module => module.AssistantPanel), { ssr: false });

export type HeroCategory = { slug: string; name: string; icon: string };

export function Hero({ categories }: { categories: HeroCategory[] }) {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const { cityId } = useDemo();
  return (
    <section className="bg-surface">
      <div className="welcome">
        <div className="welcome-inner">
          <div className="welcome-search">
            <h1 className="font-bold leading-[1.16] text-ink">Everything you need. <span className="whitespace-nowrap text-accent">One place.</span></h1>
            <div id="marketplace-search" className="mx-auto mt-4 max-w-2xl scroll-mt-28">
              <SearchField primary label="Search the marketplace" placeholder="Search Arizona" />
            </div>
            <div className="mt-1 flex min-h-11 items-center justify-between gap-1 text-sm sm:justify-center sm:gap-5">
              <div className="sm:hidden"><LocationPicker /></div>
              <button type="button" onClick={() => setAssistantOpen(true)} className="min-h-11 rounded-md px-1 font-semibold text-accent hover:underline">Search assistant</button>
              <span className="hidden text-ink-muted sm:inline">Press <kbd className="rounded border border-line-strong bg-surface px-1.5 py-0.5">/</kbd> to search</span>
            </div>
          </div>
        </div>
      </div>
      <div className="container-page pt-3 pb-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold sm:text-xl">Browse categories</h2>
          <Link href="/categories" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent hover:underline">View all <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
        <nav aria-label="Marketplace categories" className="category-strip">
          {categories.map(category => (
            <Link key={category.slug} href={categoryHref(category.slug, cityId)} prefetch={false} className="category-tile">
              <CategoryPhoto slug={category.slug} variant="thumbnail" className="rounded-xl" />
              <span>{category.name}</span>
            </Link>
          ))}
        </nav>
      </div>
      {assistantOpen ? <AssistantPanel open onOpenChange={setAssistantOpen} /> : null}
    </section>
  );
}
