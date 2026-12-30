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
 * Hero photography: locally hosted, pre-encoded Pexels stock (Pexels License), one
 * coordinated grade across the set. Illustrative only, never a provider identity.
 * Sources are recorded in docs/ASSET-LICENSES.md.
 */
const BASE = "/hero/v3";
const PHOTOS = {
  entrepreneur: { w: 800, h: 1067 },
  technician: { w: 800, h: 600 },
  dining: { w: 800, h: 500 },
  retail: { w: 800, h: 1067 },
  creative: { w: 800, h: 800 },
  cafe: { w: 800, h: 800 },
} as const;
type PhotoKey = keyof typeof PHOTOS;

function Photo({ photo, sizes, eager = false }: { photo: PhotoKey; sizes: string; eager?: boolean }) {
  const meta = PHOTOS[photo];
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={`${BASE}/${photo}-800.webp`}
      srcSet={`${BASE}/${photo}-480.webp 480w, ${BASE}/${photo}-800.webp 800w`}
      sizes={sizes}
      alt=""
      width={meta.w}
      height={meta.h}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "low"}
      decoding="async"
      draggable={false}
    />
  );
}

export function Hero({ categories }: { categories: HeroCategory[] }) {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const { cityId } = useDemo();

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-stage">
        <div className="hero-gallery hero-gallery-left" aria-hidden="true">
          <figure className="hero-frame hero-frame-tall">
            <Photo photo="entrepreneur" sizes="(min-width: 1600px) 24vw, (min-width: 1024px) 24vw, 0px" eager />
          </figure>
          <figure className="hero-frame hero-frame-small">
            <Photo photo="technician" sizes="(min-width: 1600px) 15vw, 0px" />
          </figure>
        </div>

        <div className="hero-core">
          <h1 id="hero-heading" className="hero-title">
            Everything you need.
            <br />
            <span className="hero-title-accent">One place.</span>
          </h1>

          <div id="marketplace-search" className="hero-search scroll-mt-28">
            <div className="hero-search-row">
              <div className="hero-loc">
                <LocationPicker />
              </div>
              <span className="hero-divider" aria-hidden="true" />
              <div className="hero-field">
                <SearchField primary label="Search the marketplace" placeholder="Search Arizona" />
              </div>
            </div>
          </div>

          <div className="hero-meta">
            <span className="hero-hint">
              Press <kbd>/</kbd> to search
            </span>
            <span className="hero-meta-dot" aria-hidden="true" />
            <button type="button" onClick={() => setAssistantOpen(true)} className="hero-assist">
              Search assistant
            </button>
          </div>
        </div>

        <div className="hero-gallery hero-gallery-right" aria-hidden="true">
          <figure className="hero-frame hero-frame-small">
            <Photo photo="dining" sizes="(min-width: 1600px) 15vw, 0px" />
          </figure>
          <figure className="hero-frame hero-frame-tall">
            <Photo photo="retail" sizes="(min-width: 1600px) 24vw, (min-width: 1024px) 24vw, 0px" eager />
          </figure>
        </div>
      </div>

      <div className="hero-mosaic" aria-hidden="true">
        <figure className="hero-frame">
          <Photo photo="entrepreneur" sizes="46vw" eager />
        </figure>
        <figure className="hero-frame">
          <Photo photo="cafe" sizes="46vw" />
        </figure>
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
