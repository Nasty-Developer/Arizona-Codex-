import Link from "next/link";
import { ChevronRight, Clock, MapPin, ShieldCheck, Star } from "lucide-react";
import type { BusinessDetail } from "@/lib/data/catalog";
import { toListing } from "@/lib/data/catalog";
import { isSampleBusiness } from "@/lib/catalogue-provenance";
import { currentUser } from "@/lib/api/server";
import { CategoryPhoto } from "@/components/listings/category-photo";
import { ListingCard } from "@/components/listings/listing-card";
import { BookingForm, EnquiryForm } from "@/components/listings/booking-form";
import { DemoTag } from "@/components/ui/badge";

function inr(value: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export async function BusinessPage({ detail }: { detail: BusinessDetail }) {
  const { business, offerings, reviews, related } = detail;
  const viewer = await currentUser();
  const sample = isSampleBusiness(business);
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : business.rating_avg;

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[12px] text-ink-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <Link href={`/category/${business.category_slug}`} className="hover:text-ink">
          {business.category_name}
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="text-ink-soft">{business.name}</span>
      </nav>

      <div className="mt-5 grid gap-10 lg:grid-cols-[1fr_360px] [&>*]:min-w-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <DemoTag label={business.category_name} />
            {!sample && business.verification_level !== "none" ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] text-ink-soft">
                <ShieldCheck className="size-3" aria-hidden="true" />
                Admin reviewed
              </span>
            ) : null}
            {sample ? <span className="text-xs font-semibold text-warning">Sample listing</span> : business.rating_count > 0 ? (
              <span className="inline-flex items-center gap-1 text-[12px] text-ink-muted">
                <Star className="size-3 fill-current" aria-hidden="true" />
                {average.toFixed(1)} · {business.rating_count} {business.rating_count === 1 ? "review" : "reviews"}
              </span>
            ) : (
              <span className="text-[12px] text-ink-muted">No reviews yet</span>
            )}
          </div>

          <h1 className="mt-2 text-[clamp(1.7rem,3.6vw,2.5rem)] font-extrabold leading-[1.1] text-ink">{business.name}</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-muted">{business.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              {business.area ? `${business.area}, ` : ""}
              {business.city}
            </span>
            {business.distance_km !== null ? <span>{business.distance_km.toFixed(1)} km away</span> : null}
            {!sample && business.phone ? <span className="font-medium text-ink-soft">{business.phone}</span> : null}
          </div>

          <div className="relative mt-5 overflow-hidden rounded-2xl border border-line shadow-e1">
            <CategoryPhoto slug={business.category_slug} listingSlug={business.slug} eager variant="detail" className="max-h-[420px]" />
          </div>

          {sample ? <p className="mt-4 rounded-lg border border-line bg-surface-2 p-3 text-sm text-ink-soft">This is an illustrative sample business. Prices, hours, address and booking requests are demonstration data, not real availability or customer reviews.</p> : null}

          <section aria-labelledby="offerings-heading" className="mt-8">
            <h2 id="offerings-heading" className="text-lg font-semibold text-ink">
              What they offer
            </h2>
            {offerings.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">This business has not published any services yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {offerings.map((offering) => (
                  <li key={offering.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-ink">{offering.name}</p>
                      {offering.description ? <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-muted">{offering.description}</p> : null}
                      {offering.duration_min ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] text-ink-muted">
                          <Clock className="size-3" aria-hidden="true" />
                          {offering.duration_min} min
                        </p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-[14px] font-bold text-ink">
                      {inr(offering.price_inr)}
                      <span className="ml-1 text-[11.5px] font-medium text-ink-muted">{offering.price_unit}</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="details-heading" className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <h2 id="details-heading" className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                <Clock className="size-3.5" aria-hidden="true" />
                Opening hours
              </h2>
              <ul className="mt-2 space-y-1">
                {business.hours.length === 0 ? (
                  <li className="text-[13px] text-ink-muted">Not published yet.</li>
                ) : (
                  business.hours.map((hour) => (
                    <li key={hour.day} className="flex justify-between gap-3 text-[13px] text-ink-muted">
                      <span>{hour.day}</span>
                      <span>{hour.label}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <h2 className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                <MapPin className="size-3.5" aria-hidden="true" />
                Where they work
              </h2>
              <p className="mt-2 text-[13px] text-ink-muted">{business.address || `${business.area}, ${business.city}`}</p>
              {business.service_areas.length > 0 ? (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {business.service_areas.map((area) => (
                    <li key={area} className="rounded-full border border-line px-2 py-0.5 text-[12px] text-ink-muted">
                      {area}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>

          <section aria-labelledby="reviews-heading" className="mt-10">
            <h2 id="reviews-heading" className="text-lg font-semibold text-ink">
              Reviews
            </h2>
            {sample ? <p className="mt-2 text-sm text-ink-muted">Sample reviews are not displayed as customer feedback.</p> : reviews.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">
                No reviews yet. Reviews can be submitted after a completed booking.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-line bg-surface p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[13px] font-medium text-ink">
                        {review.author}
                        {review.verified_booking ? <span className="ml-2 text-[11px] text-success">verified booking</span> : null}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[12px] text-ink-muted">
                        <Star className="size-3 fill-current" aria-hidden="true" />
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                    {review.title ? <p className="mt-1 text-[13px] font-semibold text-ink">{review.title}</p> : null}
                    <p className="mt-1 text-[13px] text-ink-muted">{review.body}</p>
                    <p className="mt-1 text-[11px] text-ink-muted">{formatDate(review.created_date)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside aria-label="Actions" className="lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-4">
            <BookingForm
              businessId={business.id}
              businessName={business.name}
              offerings={offerings.map((offering) => ({
                id: offering.id,
                name: offering.name,
                price_inr: offering.price_inr,
                price_unit: offering.price_unit,
                duration_min: offering.duration_min,
              }))}
              signedIn={Boolean(viewer)}
              emailVerified={Boolean(viewer?.email_verified)}
            />
            <EnquiryForm businessId={business.id} signedIn={Boolean(viewer)} />
            <div className="rounded-2xl border border-dashed border-line-strong bg-surface-2/50 p-4">
              <p className="text-[12px] font-semibold text-ink">How this works</p>
              <ul className="mt-2 grid gap-1 text-[11.5px] text-ink-muted">
                <li>Requests are stored against your account immediately.</li>
                <li>The business is notified and confirms or declines.</li>
                <li>No card details are collected; payments are sandbox only.</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="mt-14">
          <h2 id="related-heading" className="text-lg font-semibold text-ink">
            More in {business.category_name}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <li key={item.id}>
                <ListingCard listing={toListing(item)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
