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

/**
 * Hero photography: locally hosted, pre-encoded Pexels stock (Pexels License).
 * Illustrative marketplace imagery only, never a provider identity. Credits in docs/ASSET-LICENSES.md.
 */
const BASE = "/hero/v2";
const SRC = {
  service: { w: 800, h: 1000, src: "https://www.pexels.com/photo/professional-business-meeting-in-modern-office-setting-31759725/" },
  dining: { w: 800, h: 600, src: "https://www.pexels.com/photo/people-inside-a-restaurant-6830166/" },
  retail: { w: 800, h: 600, src: "https://www.pexels.com/photo/portrait-of-a-woman-in-a-store-6949788/" },
  cafe: { w: 800, h: 600, src: "https://www.pexels.com/photo/barista-taking-orders-from-a-customer-4921159/" },
} as const;
type PhotoKey = keyof typeof SRC;

function HeroPhoto({ photo, sizes, priority = false, className }: { photo: PhotoKey; sizes: string; priority?: boolean; className?: string }) {
  const meta = SRC[photo];
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={`${BASE}/${photo}-800.webp`}
      srcSet={`${BASE}/${photo}-480.webp 480w, ${BASE}/${photo}-800.webp 800w`}
      sizes={sizes}
      alt=""
      width={meta.w}
      height={meta.h}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "low"}
      decoding="async"
      className={className}
    />
  );
}

export function Hero({ categories }: { categories: HeroCategory[] }) {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const { cityId } = useDemo();
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container-page">
        <div className="hero-inner">
          <div className="hero-side hero-side-left" aria-hidden="true">
            <HeroPhoto photo="service" sizes="(min-width: 1280px) 240px, 18vw" priority />
          </div>

          <div className="hero-core">
            <h1 id="hero-heading" className="hero-title">
              Everything you need. <span className="hero-title-accent">One place.</span>
            </h1>
            <div id="marketplace-search" className="hero-search scroll-mt-28">
              <SearchField primary label="Search the marketplace" placeholder="Search Arizona" />
            </div>
            <div className="hero-meta">
              <LocationPicker />
              <button type="button" onClick={() => setAssistantOpen(true)} className="hero-assist">
                Search assistant
              </button>
              <span className="hero-hint">
                Press <kbd>/</kbd> to search
              </span>
            </div>
          </div>

          <div className="hero-side hero-side-right" aria-hidden="true">
            <HeroPhoto photo="dining" sizes="(min-width: 1280px) 240px, 18vw" priority />
            <HeroPhoto photo="retail" sizes="(min-width: 1280px) 240px, 18vw" />
          </div>

          <div className="hero-strip" aria-hidden="true">
            <HeroPhoto photo="retail" sizes="(max-width: 1023px) 46vw, 320px" priority />
            <HeroPhoto photo="cafe" sizes="(max-width: 1023px) 46vw, 320px" />
          </div>
        </div>
      </div>

      <div className="container-page hero-categories">
        <div className="hero-categories-head">
          <h2>Browse categories</h2>
          <Link href="/categories" className="hero-categories-link">
            View all <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <nav aria-label="Marketplace categories" className="category-strip">
          {categories.map(category => (
            <Link key={category.slug} href={categoryHref(category.slug, cityId)} prefetch={false} className="category-tile">
              <CategoryPhoto slug={category.slug} variant="thumbnail" className="rounded-xl" />
              <span>{category.name}</span>
            </Link>
          ))}
        </nav>
        <p className="hero-credit">
          Illustrative stock photography · <Link href="/image-credits">credits</Link>
        </p>
      </div>
      {assistantOpen ? <AssistantPanel open onOpenChange={setAssistantOpen} /> : null}
    </section>
  );
}
