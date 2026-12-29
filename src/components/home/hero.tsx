"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { SearchField } from "@/components/layout/search-field";
import { CategoryIcon } from "@/components/listings/category-icon";
import { CategoryPhoto } from "@/components/listings/category-photo";
import { useDemo } from "@/lib/store/demo-store";
import { categoryHref } from "@/lib/search-navigation";

const AssistantPanel = dynamic(() => import("@/components/assistant/assistant-panel").then(module => module.AssistantPanel), { ssr: false });

export type HeroCategory = { slug: string; name: string; icon: string };

export function Hero({ categories }: { categories: HeroCategory[] }) {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const { cityId } = useDemo();

  return (
    <section className="border-b border-line bg-surface">
      <div className="container-page py-5 text-center sm:py-6 lg:py-7">
        <h1 className="text-[clamp(1.8rem,3.25vw,2.9rem)] font-bold leading-[1.15] tracking-tight text-ink">
          Everything you need. <span className="text-accent">One place.</span>
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">Discover local businesses, services and shops.</p>
        <div id="marketplace-search" className="mx-auto mt-5 w-full max-w-2xl scroll-mt-28 sm:mt-6">
          <SearchField primary label="Search the marketplace" placeholder="Search anything" />
        </div>
        <div className="mt-2 flex items-center justify-center gap-4 text-xs sm:mt-3">
          <button type="button" onClick={() => setAssistantOpen(true)} className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-accent hover:underline">
            <Sparkles className="size-4" aria-hidden="true" /> Search assistant <span className="text-ink-muted">(preview)</span>
          </button>
          <span className="hidden text-ink-muted sm:inline">Press <kbd className="rounded border border-line px-1.5 py-0.5">/</kbd> to search</span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-left sm:mt-6">
          <h2 className="text-sm font-semibold text-ink">Browse categories</h2>
          <Link href="/categories" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">All categories <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
        <nav aria-label="Marketplace categories" className="mt-3 overflow-x-auto pb-2 lg:overflow-visible">
          <ul className="grid auto-cols-[minmax(104px,1fr)] grid-flow-col gap-2 lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-10">
            {categories.map(category => (
              <li key={category.slug}>
                <Link href={categoryHref(category.slug, cityId)} prefetch={false} className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-canvas text-center text-xs font-medium leading-tight text-ink-soft hover:border-accent focus-visible:border-accent">
                  <CategoryPhoto slug={category.slug} variant="thumbnail" />
                  <span className="flex min-h-11 items-center justify-center gap-1 px-1.5 py-2"><CategoryIcon name={category.icon} className="hidden size-4 shrink-0 text-accent sm:inline" /><span>{category.name}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {assistantOpen ? <AssistantPanel open onOpenChange={setAssistantOpen} /> : null}
    </section>
  );
}
