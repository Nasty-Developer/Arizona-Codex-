import { Banknote, Building2, CalendarCheck, ShieldCheck, Users } from "lucide-react";
import { serverApi } from "@/lib/api/server";
import { AdminStats, type Stat } from "@/components/admin/admin-stats";
import { EmptyState } from "@/components/ui/empty-state";

type Stats = {
  users: number;
  customers: number;
  owners: number;
  admins: number;
  businesses: number;
  pending_businesses: number;
  approved_businesses: number;
  bookings: number;
  bookings_open: number;
  enquiries_open: number;
  reviews: number;
  gmv_inr: number;
  commission_inr: number;
  open_disputes: number;
  commission_rate: number;
};

function inr(value: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export default async function AdminOverview() {
  const result = await serverApi<Stats>("admin.stats");
  if (!result.ok) {
    return <EmptyState icon={ShieldCheck} title="Statistics unavailable" body={result.message} />;
  }
  const stats = result.data;
  const items: Stat[] = [
    { label: "Users", value: stats.users, hint: `${stats.customers} customers · ${stats.owners} owners`, icon: Users },
    { label: "Businesses", value: stats.businesses, hint: `${stats.approved_businesses} approved · ${stats.pending_businesses} pending`, icon: Building2 },
    { label: "Bookings", value: stats.bookings, hint: `${stats.bookings_open} open`, icon: CalendarCheck },
    { label: "Commission earned", value: inr(stats.commission_inr), hint: `${(stats.commission_rate * 100).toFixed(1)}% of ${inr(stats.gmv_inr)} GMV`, icon: Banknote },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Platform overview</h1>
        <p className="mt-1 text-[13.5px] text-ink-muted">Live counts from the marketplace database.</p>
      </div>
      <AdminStats stats={items} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Open enquiries</p>
          <p className="mt-2 text-xl font-extrabold text-ink">{stats.enquiries_open}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Published reviews</p>
          <p className="mt-2 text-xl font-extrabold text-ink">{stats.reviews}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Open disputes</p>
          <p className="mt-2 text-xl font-extrabold text-ink">{stats.open_disputes}</p>
        </div>
      </div>
    </div>
  );
}
