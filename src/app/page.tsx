import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Handshake, LifeBuoy, ShieldCheck, Store, UtensilsCrossed, Wrench } from "lucide-react";
import { CITIES } from "@/lib/fixtures/cities";
import { categories, featuredListings } from "@/lib/data/catalog";
import { Hero } from "@/components/home/hero";
import { ListingCard } from "@/components/listings/listing-card";
import { CategoryIcon } from "@/components/listings/category-icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { DemoTag } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Arizona — Everything you need. One place.",
  description:
    "A marketplace for local businesses, products, food, services and freelancers. Search once, compare plainly, book or enquire with the business directly.",
};

const STEPS = [
  {
    title: "Search once",
    body: "One query spans businesses, products, services and freelancers. Filters stay in the URL so a result set can be shared.",
  },
  {
    title: "Compare plainly",
    body: "Every card shows the same fields: area, price from, rating and what the business actually offers.",
  },
  {
    title: "Book or ask",
    body: "Bookings and enquiries are stored against your account, and the business is notified the moment something changes.",
  },
];

const FAQ = [
  {
    q: "Who can list a business?",
    a: "Any registered business owner can submit a listing with its address, hours, contact details and services. A listing only becomes public after an administrator approves it.",
  },
  {
    q: "How do bookings work?",
    a: "You pick a service and a time. The request is stored immediately, the business confirms or declines, and both sides get a notification. Overlapping requests for the same slot are rejected.",
  },
  {
    q: "Is payment collected?",
    a: "Not yet. Every transaction is created in sandbox mode with a 2% commission recorded, so the revenue model is testable without moving real money.",
  },
  {
    q: "What happens to my data?",
    a: "Accounts, bookings, enquiries and reviews are stored server-side against your account. Passwords are hashed and sessions are httpOnly cookies that you can revoke by signing out.",
  },
];

export default async function HomePage() {
  const [categoryList, featured] = await Promise.all([categories(), featuredListings(9)]);
  const preview = featured.slice(0, 3);

  const byCategory = new Map<string, typeof featured>();
  for (const listing of featured) {
    const list = byCategory.get(listing.categorySlug) ?? [];
    list.push(listing);
    byCategory.set(listing.categorySlug, list);
  }

  return (
    <>
      <Hero
        preview={preview}
        categories={categoryList.map((c) => ({ slug: c.slug, name: c.name, icon: c.icon }))}
        stats={{ listings: categoryList.reduce((sum, c) => sum + c.business_count, 0), categories: categoryList.length, cities: CITIES.length }}
      />

      <section aria-labelledby="featured-heading" className="container-page reveal py-14 lg:py-16">
        <SectionHeading
          eyebrow="Live on Arizona"
          title="Businesses you can book today"
          description="Every card below is an approved listing stored in the marketplace database, with real prices and real availability."
          action={
            <Link href="/discover" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent underline-offset-4 hover:underline">
              Browse everything
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />
        {featured.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={Store}
              title="No approved listings yet"
              body="Once a business is approved by an administrator it appears here. You can register a business from the partner page."
              action={
                <Link href="/partner/register" className="mt-2 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
                  List a business
                </Link>
              }
            />
          </div>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
            {featured.map((listing) => (
              <li key={listing.id}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="categories-heading" className="container-page reveal py-14 lg:py-16">
        <SectionHeading
          eyebrow="Categories"
          title="Every kind of local work"
          description="Categories and subcategories are stored in the database and counted live, so the numbers below are real."
        />
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categoryList.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/category/${category.slug}`}
                className="card-lift group flex h-full items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-e1 hover:border-line-strong"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <CategoryIcon name={category.icon} className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-ink">{category.name}</span>
                    <span className="rounded-full bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-ink-soft">
                      {category.business_count}
                    </span>
                  </span>
                  <span className="mt-1 block line-clamp-2 text-[12.5px] leading-relaxed text-ink-muted">{category.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {byCategory.size > 0 ? (
        <section aria-labelledby="collections-heading" className="border-y border-line bg-surface/50">
          <div className="container-page reveal py-14 lg:py-16">
            <SectionHeading
              eyebrow="Collections"
              title="Shops and kitchens"
              description="Two collections side by side, pulled from the same catalogue the search uses."
            />
            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              {[
                { slug: "shopping", icon: Store, label: "Products" },
                { slug: "food", icon: UtensilsCrossed, label: "Food" },
              ].map((collection) => {
                const items = byCategory.get(collection.slug) ?? [];
                const Icon = collection.icon;
                return (
                  <div key={collection.slug}>
                    <div className="mb-3 flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-full border border-line bg-surface-2">
                        <Icon className="size-4 text-ink-muted" aria-hidden="true" />
                      </span>
                      <h3 className="text-sm font-semibold text-ink">{collection.label}</h3>
                      <DemoTag className="ml-auto" label="Live catalogue" />
                    </div>
                    {items.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-line-strong p-4 text-[13px] text-ink-muted">
                        Nothing approved in this collection yet.
                      </p>
                    ) : (
                      <ul className="grid gap-4 sm:grid-cols-2">
                        {items.slice(0, 4).map((listing) => (
                          <li key={listing.id}>
                            <ListingCard listing={listing} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="how-heading" className="container-page reveal py-14 lg:py-16">
        <SectionHeading eyebrow="How Arizona works" title="Three steps, no surprises" />
        <ol className="mt-7 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="card-lift rounded-2xl border border-line bg-surface p-6 shadow-e1 hover:border-line-strong">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent-soft text-[15px] font-extrabold text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-[16px] font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="partner-heading" className="container-page py-14 lg:py-16">
        <div
          className="relative overflow-hidden rounded-3xl border border-line bg-midnight p-7 text-platinum shadow-e2 sm:p-12"
          style={{
            backgroundImage:
              "radial-gradient(80% 120% at 0% 0%, color-mix(in srgb, var(--accent) 34%, transparent) 0%, transparent 58%), radial-gradient(70% 100% at 100% 100%, color-mix(in srgb, var(--brand-steel) 40%, transparent) 0%, transparent 60%)",
          }}
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase">
                <Handshake className="size-3.5" aria-hidden="true" />
                For partners
              </p>
              <h2 id="partner-heading" className="text-2xl font-extrabold leading-tight sm:text-[2rem]">
                List a business, free while Arizona grows
              </h2>
              <p className="mt-2 text-sm text-platinum/75">
                Free to list. A 2% commission is recorded on each completed booking in sandbox mode; no live payment is
                collected yet.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/partner/register"
                className="inline-flex h-11 items-center rounded-full bg-platinum px-5 text-[13px] font-semibold text-midnight transition-opacity hover:opacity-90"
              >
                List your business
              </Link>
              <Link
                href="/partner"
                className="inline-flex h-11 items-center rounded-full border border-white/20 px-5 text-[13px] font-medium text-platinum transition-colors hover:bg-white/10"
              >
                How partnership works
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="trust-heading" className="container-page reveal py-14 lg:py-16">
        <SectionHeading
          eyebrow="Trust and safety"
          title="What this marketplace does and does not claim"
          description="Clarity matters more than badges. These are the rules the build follows."
        />
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: BadgeCheck,
              title: "Reviewed listings",
              body: "A listing is only public after an administrator approves it, and every decision is written to an audit log.",
            },
            {
              icon: ShieldCheck,
              title: "Server-enforced roles",
              body: "Customers, business owners and administrators are checked on the server for every action, not just in the interface.",
            },
            {
              icon: LifeBuoy,
              title: "A visible way out",
              body: "Every empty state offers a next step, and any booking can be cancelled with a recorded reason.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className="card-lift rounded-2xl border border-line bg-surface p-6 shadow-e1 hover:border-line-strong">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent-soft">
                  <Icon className="size-4 text-accent" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[16px] font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="faq-heading" className="container-page pb-16 pt-14 lg:pb-20">
        <SectionHeading eyebrow="FAQ" title="Questions this build expects" />
        <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-e1">
          {FAQ.map((item) => (
            <details key={item.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink">
                {item.q}
                <span aria-hidden="true" className="text-ink-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 max-w-2xl text-sm text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 flex items-center gap-2 text-[12px] text-ink-muted">
          <Wrench className="size-3.5" aria-hidden="true" />
          Still curious? The help centre explains every flow end to end.
          <Link href="/help" className="font-medium text-accent underline-offset-4 hover:underline">
            Open help
          </Link>
        </p>
      </section>
    </>
  );
}
