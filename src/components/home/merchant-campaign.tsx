import Link from "next/link";
import { ArrowRight, BadgeCheck, Store, Users } from "lucide-react";

const INCLUDED = [
  "Free introductory listing",
  "No listing fees",
  "Simple onboarding",
  "Business profile creation",
  "Customer discovery",
  "Direct enquiries where supported",
];

/**
 * Merchant acquisition band. Sits directly under the marketplace categories and
 * stays deliberately compact so it never competes with customer search.
 * Photography is the graded, licensed hero set (docs/ASSET-LICENSES.md).
 */
export function MerchantCampaign() {
  return (
    <section aria-labelledby="campaign-heading" className="container-page pt-2 pb-6">
      <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-e1">
        <div className="grid items-stretch gap-0 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div className="relative hidden md:block" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero/v3/entrepreneur-800.webp"
              alt=""
              width={800}
              height={1067}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          </div>

          <div className="p-5 sm:p-7">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              <Store className="size-3.5" aria-hidden="true" />
              Free introductory listing
            </p>
            <h2 id="campaign-heading" className="mt-3 text-[clamp(1.35rem,2.6vw,1.85rem)] font-extrabold leading-tight text-ink">
              Get Your Business Discovered
            </h2>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-muted">
              List your business on Arizona for free and help customers discover what you offer. Shops, restaurants,
              salons, home services, freelancers, classes and professional practices are all welcome.
            </p>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {INCLUDED.map(item => (
                <li key={item} className="flex items-start gap-2 text-[13px] text-ink-soft">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                href="/partner/register"
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-[13.5px] font-semibold text-accent-ink hover:bg-accent-hover"
              >
                List Your Business Free
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/business#how-it-works"
                className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[13.5px] font-semibold text-ink-soft hover:border-line-strong hover:text-ink"
              >
                How It Works
              </Link>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-muted">
                <Users className="size-3.5" aria-hidden="true" />
                Reviewed by a person, never auto-published
              </span>
            </div>

            <p className="mt-3 text-[11.5px] leading-relaxed text-ink-muted">
              There are no listing charges during this campaign. Arizona does not promise customers, sales or earnings.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
