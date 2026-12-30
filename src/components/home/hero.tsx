"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, BadgeCheck, MapPin, Sparkles } from "lucide-react";
import { useState } from "react";
import { SearchField } from "@/components/layout/search-field";
import { LocationPicker } from "@/components/layout/location-picker";
import { CategoryPhoto } from "@/components/listings/category-photo";
import { useDemo } from "@/lib/store/demo-store";
import { categoryHref } from "@/lib/search-navigation";
import { CITIES } from "@/lib/fixtures/cities";
import { PHOTO_BASE } from "@/lib/marketplace-photos";

const AssistantPanel = dynamic(() => import("@/components/assistant/assistant-panel").then(module => module.AssistantPanel), { ssr: false });

export type HeroCategory = { slug: string; name: string; icon: string };

/** Editorial collage: locally hosted, pre-encoded stock photography (see /image-credits). */
const COLLAGE = [
  { key: "artisan", alt: "" },
  { key: "neighbourhood", alt: "" },
  { key: "dining", alt: "" },
];

export function Hero({ categories }: { categories: HeroCategory[] }) {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const { cityId } = useDemo();
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-atmosphere" aria-hidden="true" />
      <div className="container-page">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-eyebrow">
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              Local businesses, services &amp; shops
            </p>
            <h1 id="hero-heading" className="hero-title">
              Everything you need. <span className="hero-title-accent">One place.</span>
            </h1>
            <p className="hero-lede">
              Search once across neighbourhood shops, trusted services and local specialists. Compare what is
              offered, then request a booking the business confirms.
            </p>

            <div className="hero-search">
              <div id="marketplace-search" className="scroll-mt-28">
                <SearchField primary label="Search the marketplace" placeholder="Search Arizona" />
              </div>
              <div className="hero-search-meta">
                <div className="sm:hidden"><LocationPicker /></div>
                <button type="button" onClick={() => setAssistantOpen(true)} className="hero-assist">
                  <Sparkles className="size-4" aria-hidden="true" />
                  Search assistant
                </button>
                <span className="hero-hint">
                  Press <kbd>/</kbd> to search
                </span>
              </div>
            </div>

            <ul className="hero-trust">
              <li>
                <BadgeCheck className="size-4" aria-hidden="true" />
                <span>Listings reviewed before they go live</span>
              </li>
              <li>
                <MapPin className="size-4" aria-hidden="true" />
                <span>{CITIES.length} cities covered</span>
              </li>
              <li>
                <ArrowRight className="size-4" aria-hidden="true" />
                <span>{categories.length} categories to browse</span>
              </li>
            </ul>
          </div>

          <div className="hero-visual">
            <div className="hero-collage">
              {COLLAGE.map((photo, index) => (
                <figure key={photo.key} className={`hero-shot hero-shot-${index + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${PHOTO_BASE}/${photo.key}-480.webp`}
                    srcSet={`${PHOTO_BASE}/${photo.key}-320.webp 320w, ${PHOTO_BASE}/${photo.key}-480.webp 480w, ${PHOTO_BASE}/${photo.key}-800.webp 800w`}
                    sizes="(max-width: 899px) 40vw, 300px"
                    alt={photo.alt}
                    width={800}
                    height={500}
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "low"}
                    decoding="async"
                  />
                </figure>
              ))}
              <div className="hero-plate">
                <span className="hero-plate-label">How it works</span>
                <span className="hero-plate-line">Choose an offering, request a time, the business confirms.</span>
                <span className="hero-plate-foot">No payment is collected today</span>
              </div>
            </div>
            <p className="hero-credit">
              Illustrative stock photography ·{" "}
              <Link href="/image-credits">credits</Link>
            </p>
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
      </div>
      {assistantOpen ? <AssistantPanel open onOpenChange={setAssistantOpen} /> : null}
    </section>
  );
}
