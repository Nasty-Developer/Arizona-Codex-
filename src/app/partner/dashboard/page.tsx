import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck, MessageSquare, Package } from "lucide-react";
import { currentUser, serverApi } from "@/lib/api/server";

export const metadata: Metadata = { title: "Business dashboard" };

type Mine = {
  businesses: Array<{
    id: string; name: string; slug: string; status: string; area: string; city: string;
    offerings: Array<{ id: string; name: string; price_inr: number; status: string }>;
    bookings_open: number; enquiries_open: number;
  }>;
};

const TONE: Record<string, string> = {
  approved: "border-success/30 bg-success/10 text-success",
  pending: "border-warning/30 bg-warning/10 text-warning",
  rejected: "border-danger/30 bg-danger/10 text-danger",
  suspended: "border-danger/30 bg-danger/10 text-danger",
  draft: "border-line bg-surface-2 text-ink-muted",
};

export default async function PartnerDashboardPage() {
  const user = await currentUser();
  if (!user) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 text-center shadow-e1">
          <h1 className="text-xl font-bold text-ink">Sign in to manage your business</h1>
          <Link href="/login?next=/partner/dashboard" className="mt-4 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  const result = await serverApi<Mine>("business.mine");
  const businesses = result.ok ? result.data.businesses : [];

  return (
    <div className="container-page py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Partner workspace</p>
          <h1 className="mt-2 text-[clamp(1.5rem,3vw,2rem)] font-extrabold leading-tight text-ink">Your businesses</h1>
          <p className="mt-1.5 text-[13.5px] text-ink-muted">Every number here is scoped to your account and read from the database.</p>
        </div>
        <Link href="/partner/register" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
          Add a business <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {businesses.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line-strong bg-surface/60 p-8 text-center">
          <Package className="mx-auto size-6 text-ink-muted" aria-hidden="true" />
          <p className="mt-3 text-[14px] font-semibold text-ink">No business yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] text-ink-muted">
            Register one and an administrator will review it. You can add products and services straight away.
          </p>
          <Link href="/partner/register" className="mt-4 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
            Register a business
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid gap-4 lg:grid-cols-2">
          {businesses.map((business) => (
            <article key={business.id} className="rounded-2xl border border-line bg-surface p-5 shadow-e1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15.5px] font-bold text-ink">{business.name}</h2>
                  <p className="text-[12.5px] text-ink-muted">{[business.area, business.city].filter(Boolean).join(", ")}</p>
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${TONE[business.status] ?? TONE.draft}`}>
                  {business.status}
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { icon: Package, label: "Offerings", value: business.offerings.length },
                  { icon: CalendarCheck, label: "Open bookings", value: business.bookings_open },
                  { icon: MessageSquare, label: "Open enquiries", value: business.enquiries_open },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-line bg-surface-2/60 px-2 py-3">
                    <stat.icon className="mx-auto size-3.5 text-ink-muted" aria-hidden="true" />
                    <dd className="mt-1 text-[17px] font-extrabold text-ink">{stat.value}</dd>
                    <dt className="text-[10.5px] uppercase tracking-wide text-ink-muted">{stat.label}</dt>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/business/${business.slug}`} className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12.5px] font-medium text-ink-soft">
                  View public page
                </Link>
                <Link href="/partner/listings" className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12.5px] font-medium text-ink-soft">
                  Manage listings
                </Link>
                <Link href="/partner/requests" className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12.5px] font-medium text-ink-soft">
                  Requests
                </Link>
                <Link href="/partner/settings" className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12.5px] font-medium text-ink-soft">
                  Edit business profile
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
