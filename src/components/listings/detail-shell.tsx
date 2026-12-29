import Link from "next/link";
import { ChevronRight, Clock, MapPin, ShieldQuestion, Star } from "lucide-react";
import { cityById } from "@/lib/fixtures/cities";
import { categoryName } from "@/lib/fixtures/categories";
import { formatDate, formatInr, formatPriceWithUnit } from "@/lib/format";
import type { BusinessProfile, FreelancerProfile, Listing, MenuItem, ProductVariant, Review } from "@/lib/types";
import { AvailabilityPill, DemoTag } from "@/components/ui/badge";
import { SchematicTile } from "./schematic";
import { SaveButton } from "./save-button";
import { AddToCartButton, RequestButton } from "./actions";
import { MenuList } from "./menu-list";
import { VariantPicker } from "./variant-picker";
import { ListingCard, listingHref } from "./listing-card";

export interface DetailShellProps {
  listing: Listing;
  reviews: Review[];
  related: Listing[];
  menu?: Array<{ section: string; items: MenuItem[] }>;
  variants?: ProductVariant[];
  freelancer?: FreelancerProfile;
  business?: BusinessProfile;
}

export function DetailShell({ listing, reviews, related, menu, variants, freelancer, business }: DetailShellProps) {
  const city = cityById(listing.cityId);

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[12px] text-ink-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <Link href={`/category/${listing.categorySlug}`} className="hover:text-ink">
          {categoryName(listing.categorySlug)}
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="text-ink-soft">{listing.title}</span>
      </nav>

      <div className="mt-5 grid gap-10 lg:grid-cols-[1fr_360px] [&>*]:min-w-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <DemoTag label={`Demo ${listing.kind}`} />
            {listing.availability !== "available" ? <AvailabilityPill availability={listing.availability} /> : null}
            <span className="text-[12px] text-ink-muted">Added {formatDate(listing.createdAt)}</span>
          </div>

          <h1 className="mt-2 text-[clamp(1.7rem,3.6vw,2.5rem)] font-extrabold leading-[1.1] text-ink">{listing.title}</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-muted">{listing.tagline}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              {listing.area}, {city.name}
            </span>
            {listing.rating ? (
              <span className="inline-flex items-center gap-1" title="Sample rating, not a real review score">
                <Star className="size-3.5 fill-current" aria-hidden="true" />
                {listing.rating.value.toFixed(1)} · {listing.rating.count} sample ratings
              </span>
            ) : null}
          </div>

          <div className="relative mt-5 overflow-hidden rounded-2xl border border-line shadow-e1">
            <SchematicTile schematic={listing.schematic} ratio="16/9" label={listing.title} className="rounded-none" />
            <div aria-hidden="true" className="tile-sheen pointer-events-none absolute inset-0" />
          </div>

          <section aria-labelledby="about-heading" className="mt-8">
            <h2 id="about-heading" className="text-lg font-semibold text-ink">
              Overview
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{listing.description}</p>
            {listing.highlights.length > 0 ? (
              <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {listing.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2 text-[13px] text-ink-muted">
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    {highlight}
                  </li>
                ))}
              </ul>
            ) : null}
            {listing.tags.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {listing.tags.map((tag) => (
                  <li key={tag}>
                    <Link
                      href={`/search?q=${encodeURIComponent(tag)}`}
                      className="inline-flex rounded-full border border-line px-2.5 py-1 text-[11px] text-ink-muted transition-colors hover:text-ink"
                    >
                      {tag}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {menu && menu.length > 0 ? (
            <section aria-labelledby="menu-heading" className="mt-10">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="menu-heading" className="text-lg font-semibold text-ink">
                  Menu preview
                </h2>
                <DemoTag label="Dietary labels only where the fixture supplies them" />
              </div>
              <div className="mt-4">
                <MenuList restaurant={listing} sections={menu} />
              </div>
              <p className="mt-3 text-[12px] text-ink-muted">
                Menu prices are samples. No order, delivery estimate or availability claim is made.
              </p>
            </section>
          ) : null}

          {freelancer ? (
            <section aria-labelledby="freelancer-heading" className="mt-10">
              <h2 id="freelancer-heading" className="text-lg font-semibold text-ink">
                Skills, budget and portfolio
              </h2>
              <dl className="mt-3 grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-line bg-surface p-3">
                  <dt className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">Budget range</dt>
                  <dd className="mt-1 text-sm font-medium text-ink">
                    {formatInr(freelancer.budgetMinInr)} – {formatInr(freelancer.budgetMaxInr)}
                  </dd>
                </div>
                <div className="rounded-lg border border-line bg-surface p-3">
                  <dt className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">Typical turnaround</dt>
                  <dd className="mt-1 text-sm font-medium text-ink">{freelancer.turnaroundDays} days</dd>
                </div>
                <div className="rounded-lg border border-line bg-surface p-3">
                  <dt className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">Engagement</dt>
                  <dd className="mt-1 text-sm font-medium text-ink">Project based (demo)</dd>
                </div>
              </dl>

              <ul className="mt-4 flex flex-wrap gap-1.5">
                {freelancer.skills.map((skill) => (
                  <li key={skill} className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[12px] text-ink-soft">
                    {skill}
                  </li>
                ))}
              </ul>

              <h3 className="mt-6 text-sm font-semibold text-ink">Sample portfolio</h3>
              <ul className="mt-2 grid gap-3 sm:grid-cols-3">
                {freelancer.portfolio.map((piece) => (
                  <li key={piece.id} className="overflow-hidden rounded-lg border border-line bg-surface">
                    <div className="aspect-[4/3]" style={{ backgroundImage: `linear-gradient(135deg, ${piece.tint[0]}, ${piece.tint[1]})` }} aria-hidden="true" />
                    <div className="p-3">
                      <p className="text-[13px] font-medium text-ink">{piece.title}</p>
                      <p className="mt-0.5 text-[12px] text-ink-muted">{piece.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] text-ink-muted">
                Portfolio pieces are illustrative placeholders, not real client work.
              </p>
            </section>
          ) : null}

          {business ? (
            <section aria-labelledby="business-heading" className="mt-10">
              <h2 id="business-heading" className="text-lg font-semibold text-ink">
                About the business
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-ink-soft">{business.about}</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-line bg-surface p-4">
                  <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                    <Clock className="size-3.5" aria-hidden="true" />
                    Sample hours
                  </h3>
                  <ul className="mt-2 space-y-1">
                    {business.hours.map((hour) => (
                      <li key={hour.day} className="flex justify-between gap-3 text-[13px] text-ink-muted">
                        <span>{hour.day}</span>
                        <span>{hour.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-line bg-surface p-4">
                  <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    Service area
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {business.serviceAreas.map((area) => (
                      <li key={area} className="rounded-full border border-line px-2 py-0.5 text-[12px] text-ink-muted">
                        {area}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 flex items-start gap-1.5 text-[12px] text-ink-muted">
                    <ShieldQuestion className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    Verification shown as “{business.verification.replace(/-/g, " ")}” is a simulated state, not a real
                    check.
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          <section aria-labelledby="reviews-heading" className="mt-10">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="reviews-heading" className="text-lg font-semibold text-ink">
                Sample reviews
              </h2>
              <DemoTag label="Illustrative text, not real customers" />
            </div>
            {reviews.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">No sample reviews for this listing yet.</p>
            ) : (
              <div className="mt-3 grid gap-4 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[auto_1fr] sm:gap-6">
                <div className="flex items-center gap-3 sm:block">
                  <p className="text-3xl font-extrabold tracking-tight text-ink">
                    {(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)}
                  </p>
                  <div className="sm:mt-1">
                    <div className="flex items-center gap-0.5" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((index) => (
                        <Star key={index} className="size-3.5 fill-current text-ink-soft" />
                      ))}
                    </div>
                    <p className="mt-1 text-[11px] text-ink-muted">{reviews.length} sample reviews</p>
                  </div>
                </div>
                <ul className="space-y-1.5">
                  {[5, 4, 3, 2, 1].map((score) => {
                    const count = reviews.filter((review) => Math.round(review.rating) === score).length;
                    const share = reviews.length === 0 ? 0 : Math.round((count / reviews.length) * 100);
                    return (
                      <li key={score} className="flex items-center gap-2 text-[11px] text-ink-muted">
                        <span className="w-3 text-right tabular-nums">{score}</span>
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                          <span className="block h-full rounded-full bg-accent/70" style={{ width: `${share}%` }} />
                        </span>
                        <span className="w-8 tabular-nums">{count}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {reviews.length === 0 ? null : (
              <ul className="mt-3 space-y-2">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-lg border border-line bg-surface p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[13px] font-medium text-ink">{review.authorLabel}</p>
                      <span className="inline-flex items-center gap-1 text-[12px] text-ink-muted">
                        <Star className="size-3 fill-current" aria-hidden="true" />
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-ink-muted">{review.body}</p>
                    <p className="mt-1 text-[11px] text-ink-muted">{formatDate(review.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="limits-heading" className="mt-10 rounded-lg border border-dashed border-line-strong bg-surface-2/50 p-4">
            <h2 id="limits-heading" className="text-[13px] font-semibold text-ink">
              What this page does not do
            </h2>
            <ul className="mt-2 grid gap-1 text-[12px] text-ink-muted sm:grid-cols-2">
              <li>No real order, booking or payment.</li>
              <li>No live availability or dispatch.</li>
              <li>No contact details or third-party links.</li>
              <li>No verification or licence claim.</li>
            </ul>
          </section>
        </div>

        <aside aria-label="Actions" className="lg:sticky lg:top-36 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-e2">
            <div className="h-1 w-full bg-gradient-to-r from-accent via-steel to-accent/30" aria-hidden="true" />
            <div className="p-5">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-ink-muted uppercase">
              {listing.kind === "freelancer" ? "Indicative budget" : "Indicative price"}
            </p>
            <p className="mt-1 text-[1.75rem] font-extrabold leading-none tracking-tight text-ink">
              {listing.kind === "freelancer" && freelancer
                ? `${formatInr(freelancer.budgetMinInr)} – ${formatInr(freelancer.budgetMaxInr)}`
                : formatPriceWithUnit(listing.priceInr, listing.priceUnit)}
            </p>
            <p className="mt-1 text-[12px] text-ink-muted">
              Sample value. Taxes, delivery and fees are not calculated in Phase 1.
            </p>

            <div className="mt-4 space-y-2">
              {listing.kind === "product" ? (
                <>
                  {variants && variants.length > 0 ? <VariantPicker variants={variants} basePrice={listing.priceInr} /> : null}
                  <AddToCartButton listing={listing} />
                  <Link
                    href="/cart"
                    className="flex h-11 items-center justify-center rounded-full border border-line text-sm font-medium text-ink-soft transition-colors hover:text-ink"
                  >
                    Open demo cart
                  </Link>
                </>
              ) : listing.kind === "freelancer" ? (
                <RequestButton listing={listing} kind="brief" label="Send a demo brief" />
              ) : listing.kind === "restaurant" ? (
                <RequestButton listing={listing} kind="service" label="Ask about this kitchen" />
              ) : (
                <RequestButton listing={listing} kind="service" label="Request a quote" />
              )}

              <div className="flex items-center justify-between rounded-full border border-line px-3 py-2">
                <span className="text-[13px] text-ink-soft">Save for later</span>
                <SaveButton listingId={listing.id} title={listing.title} />
              </div>
            </div>

            <div className="mt-4 border-t border-line pt-3">
              <p className="text-[12px] text-ink-muted">
                {listing.kind === "freelancer"
                  ? "No hiring, contract, payment or messaging is connected."
                  : listing.kind === "product"
                    ? "Checkout is a review screen only. No payment details are requested."
                    : "No in-person booking is enabled and no address is collected."}
              </p>
            </div>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="mt-14">
          <h2 id="related-heading" className="text-lg font-semibold text-ink">
            More in {categoryName(listing.categorySlug)}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <li key={item.id}>
                <ListingCard listing={item} />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-ink-muted">
            <Link href={`/category/${listing.categorySlug}`} className="font-medium text-accent underline-offset-2 hover:underline">
              See the whole category
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}

export function detailMetadataTitle(listing: Listing): string {
  return listing.title;
}

export function detailHref(listing: Listing): string {
  return listingHref(listing);
}
