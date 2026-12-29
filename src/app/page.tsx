import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Store, UtensilsCrossed, LifeBuoy } from "lucide-react";
import { categories, featuredListings } from "@/lib/data/catalog";
import { Hero } from "@/components/home/hero";
import { ListingCard } from "@/components/listings/listing-card";
import { CategoryIcon } from "@/components/listings/category-icon";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Arizona — Everything you need. One place.",
  description: "Discover local businesses, services, shops and food. Browse the catalogue, compare listings and request bookings.",
};

const FAQ = [
  { q: "Who can list a business?", a: "Registered business owners can submit a listing for administrator approval." },
  { q: "How do bookings work?", a: "Choose an offering and request a time. The business can confirm or decline the request." },
  { q: "Is payment collected?", a: "No. Payments are currently sandbox-only, and sample listings are not real businesses." },
  { q: "What happens to my data?", a: "Account and request information is stored by the marketplace. See the privacy page for current information." },
];

export default async function HomePage() {
  const [categoryList, featured] = await Promise.all([categories(), featuredListings(9)]);
  const ordered = [...featured].sort((a, b) => Number(Boolean(a.isSample)) - Number(Boolean(b.isSample)));
  const sampleCount = ordered.filter(listing => listing.isSample).length;
  return (
    <>
      <Hero categories={categoryList.map(({ slug, name, icon }) => ({ slug, name, icon }))} />
      <section aria-labelledby="featured-heading" className="container-page py-7 sm:py-9">
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
          <h2 id="featured-heading" className="text-xl font-bold text-ink sm:text-2xl">Explore the marketplace</h2>
          <Link href="/discover" className="row-span-2 inline-flex items-center justify-self-end gap-1.5 whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-accent hover:border-accent">View all <ArrowRight className="size-4" aria-hidden="true" /></Link>
          <p className="text-sm text-ink-muted">Browse businesses across cities{sampleCount > 0 ? " · sample listings are labelled" : ""}.</p>
        </div>
        {ordered.length === 0 ? (
          <div className="mt-5"><EmptyState icon={Store} title="No listings available" body="Try browsing the catalogue again, or register a business for approval." action={<Link href="/partner/register" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink">List a business</Link>} /></div>
        ) : (
          <ul className="mt-5 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ordered.map((listing, index) => <li key={listing.id} className="min-w-0"><ListingCard listing={listing} eager={index < 4} /></li>)}
          </ul>
        )}
      </section>
      <section aria-labelledby="collections-heading" className="container-page py-5 sm:py-7">
        <h2 id="collections-heading" className="text-xl font-bold text-ink">Shops and kitchens</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[{ href: "/category/shopping", title: "Local shops", desc: "Explore products and makers.", Icon: Store }, { href: "/category/food", title: "Food & dining", desc: "Explore local kitchens and menus.", Icon: UtensilsCrossed }].map(({ href, title, desc, Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-4 hover:border-accent">
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent"><Icon className="size-6" aria-hidden="true" /></span>
              <span className="flex-1"><span className="block font-semibold text-ink">{title}</span><span className="text-sm text-ink-muted">{desc}</span></span>
              <ArrowRight className="size-5 text-accent" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
      <section aria-labelledby="categories-heading" className="container-page py-5 sm:py-7">
        <div className="flex items-center justify-between"><h2 id="categories-heading" className="text-xl font-bold text-ink">All categories</h2><Link href="/categories" className="text-sm font-semibold text-accent hover:underline">Browse directory</Link></div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categoryList.map(category => (
            <li key={category.slug}>
              <Link href={`/category/${category.slug}`} className="flex h-full items-start gap-3 rounded-xl border border-line bg-surface p-4 hover:border-accent" prefetch={false}>
                <CategoryIcon name={category.icon} className="mt-0.5 size-5 shrink-0 text-accent" />
                <span className="min-w-0"><span className="block text-sm font-semibold text-ink">{category.name}</span><span className="mt-1 block text-xs text-ink-muted">{category.description}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="partner-heading" className="container-page py-7">
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 md:flex-row md:items-center md:justify-between">
          <div><h2 id="partner-heading" className="text-xl font-bold text-ink">Bring your business to Arizona</h2><p className="mt-1 max-w-lg text-sm text-ink-muted">Create a listing, manage offerings and receive booking requests. Payments are not collected yet.</p></div>
          <div className="flex flex-wrap gap-2"><Link href="/partner/register" className="rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-accent-ink">List your business</Link><Link href="/partner" className="rounded-lg border border-line px-4 py-3 text-sm font-semibold text-ink-soft">Partner information</Link></div>
        </div>
      </section>
      <section aria-labelledby="help-heading" className="container-page py-5">
        <div className="flex items-center justify-between gap-3"><h2 id="help-heading" className="text-xl font-bold text-ink">Questions & help</h2><Link href="/help" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent"><LifeBuoy className="size-4" aria-hidden="true" /> Help centre</Link></div>
        <div className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">{FAQ.map(item => <details key={item.q} className="px-4 py-3"><summary className="cursor-pointer text-sm font-semibold text-ink">{item.q}</summary><p className="mt-2 text-sm text-ink-muted">{item.a}</p></details>)}</div>
      </section>
    </>
  );
}
