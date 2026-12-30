import Link from "next/link";
import { ArrowUpRight, Building2, Eye, FileClock, Inbox, LineChart, Store } from "lucide-react";
import { serverApi } from "@/lib/api/server";

type Stats = {
  businesses: number;
  pending_businesses: number;
  approved_businesses: number;
  enquiries_open: number;
  bookings: number;
  owners: number;
};

type AdminBusiness = {
  id: string;
  name: string;
  slug: string;
  status: string;
  city: string;
  category_slug: string;
  created_date: string;
};

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <div className="min-w-0">
        <p className="truncate text-[12.5px] font-medium text-ink-soft">{label}</p>
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div className="h-full rounded-full bg-accent" style={{ width: `${max > 0 ? Math.round((value / max) * 100) : 0}%` }} />
        </div>
      </div>
      <span className="text-[12.5px] font-semibold tabular-nums text-ink">{value}</span>
    </li>
  );
}

export default async function AdminGrowth() {
  const [statsResult, listResult] = await Promise.all([
    serverApi<Stats>("admin.stats"),
    serverApi<{ businesses: AdminBusiness[] }>("admin.businesses", {}),
  ]);

  const stats = statsResult.ok ? statsResult.data : null;
  const businesses = listResult.ok ? listResult.data.businesses : [];
  const drafts = businesses.filter(business => business.status === "draft").length;
  const rejected = businesses.filter(business => business.status === "rejected").length;

  const byCity = Object.entries(
    businesses.reduce<Record<string, number>>((acc, business) => {
      const key = business.city || "Unspecified";
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const byCategory = Object.entries(
    businesses.reduce<Record<string, number>>((acc, business) => {
      const key = business.category_slug || "Uncategorised";
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const maxCity = byCity[0]?.[1] ?? 0;
  const maxCategory = byCategory[0]?.[1] ?? 0;

  const kpis = [
    { label: "Registered businesses", value: stats?.businesses ?? businesses.length, icon: Building2 },
    { label: "Pending review", value: stats?.pending_businesses ?? 0, icon: FileClock },
    { label: "Approved and published", value: stats?.approved_businesses ?? 0, icon: Store },
    { label: "Draft records", value: drafts, icon: FileClock },
    { label: "Open enquiries", value: stats?.enquiries_open ?? 0, icon: Inbox },
    { label: "Business owners", value: stats?.owners ?? 0, icon: LineChart },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Growth</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] text-ink-muted">
            Acquisition and listing health for the free introductory campaign. Every figure below is read from live
            records; nothing is estimated or seeded.
          </p>
        </div>
        <Link href="/admin/applications" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
          Review applications
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {!stats ? (
        <p className="rounded-xl border border-line bg-surface px-3 py-2 text-[13px] text-ink-muted">
          Live totals are unavailable right now. Reload in a moment; nothing is being shown from cache.
        </p>
      ) : null}

      <section aria-label="Key numbers" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
            <Icon className="size-4 text-accent" aria-hidden="true" />
            <p className="mt-2 text-[1.6rem] font-extrabold leading-none tabular-nums text-ink">{value}</p>
            <p className="mt-1 text-[12.5px] text-ink-muted">{label}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="cities-heading" className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
          <h2 id="cities-heading" className="text-[14px] font-bold text-ink">
            Businesses by city
          </h2>
          {byCity.length ? (
            <ul className="mt-3 space-y-2.5">
              {byCity.slice(0, 8).map(([city, count]) => (
                <Bar key={city} label={city} value={count} max={maxCity} />
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-ink-muted">No business records yet.</p>
          )}
        </section>

        <section aria-labelledby="categories-heading" className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
          <h2 id="categories-heading" className="text-[14px] font-bold text-ink">
            Businesses by category
          </h2>
          {byCategory.length ? (
            <ul className="mt-3 space-y-2.5">
              {byCategory.slice(0, 8).map(([category, count]) => (
                <Bar key={category} label={category} value={count} max={maxCategory} />
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-ink-muted">No business records yet.</p>
          )}
        </section>
      </div>

      <section aria-labelledby="pipeline-heading" className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
        <h2 id="pipeline-heading" className="text-[14px] font-bold text-ink">
          Application pipeline
        </h2>
        <dl className="mt-3 grid gap-2 text-[13px] sm:grid-cols-3">
          <div className="flex items-baseline justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-ink-muted">Awaiting review</dt>
            <dd className="font-semibold tabular-nums text-ink">{stats?.pending_businesses ?? 0}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-ink-muted">Drafts</dt>
            <dd className="font-semibold tabular-nums text-ink">{drafts}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-ink-muted">Rejected</dt>
            <dd className="font-semibold tabular-nums text-ink">{rejected}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="untracked-heading" className="rounded-2xl border border-dashed border-line-strong bg-surface p-4">
        <h2 id="untracked-heading" className="flex items-center gap-1.5 text-[14px] font-bold text-ink">
          <Eye className="size-4 text-ink-muted" aria-hidden="true" />
          Not measured yet
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
          These are deliberately blank rather than estimated. Each needs new storage or instrumentation, which is
          described in <code className="rounded bg-surface-2 px-1">docs/MERCHANT-ONBOARDING-REQUIREMENTS.md</code> and
          has not been switched on.
        </p>
        <ul className="mt-2.5 grid gap-1.5 text-[12.5px] text-ink-muted sm:grid-cols-2">
          <li>Profile views and view sources</li>
          <li>Acquisition source per business (WhatsApp, Instagram, referral)</li>
          <li>Enquiry conversion and response time</li>
          <li>Incomplete applications abandoned mid-form</li>
        </ul>
      </section>
    </div>
  );
}
