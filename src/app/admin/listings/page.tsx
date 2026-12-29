import { PackageCheck } from "lucide-react";
import { serverApi } from "@/lib/api/server";
import { DecisionButtons } from "@/components/admin/decision-buttons";
import { EmptyState } from "@/components/ui/empty-state";

type Business = {
  id: string;
  name: string;
  slug: string;
  status: string;
  category_slug: string;
  area: string;
  city: string;
  owner_label: string;
  rating_avg: number;
  rating_count: number;
};

const STATUS_STYLE: Record<string, string> = {
  approved: "bg-success/10 text-success border-success/30",
  pending: "bg-warning/10 text-warning border-warning/30",
  rejected: "bg-danger/10 text-danger border-danger/30",
  suspended: "bg-danger/10 text-danger border-danger/30",
  draft: "bg-surface-2 text-ink-muted border-line",
};

export default async function AdminListings() {
  const result = await serverApi<{ businesses: Business[] }>("admin.businesses", {});
  const businesses = result.ok ? result.data.businesses : [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Listings</h1>
        <p className="mt-1 text-[13.5px] text-ink-muted">Every business on the platform, with its current moderation state.</p>
      </div>

      {businesses.length === 0 ? (
        <EmptyState icon={PackageCheck} title="No listings yet" body="Businesses appear here as soon as an owner submits one." />
      ) : (
        <ul className="space-y-2">
          {businesses.map((business) => (
            <li key={business.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-e1">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[14px] font-semibold text-ink">{business.name}</p>
                  <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${STATUS_STYLE[business.status] ?? STATUS_STYLE.draft}`}>
                    {business.status}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-ink-muted">
                  {business.category_slug} · {business.area}, {business.city} · {business.owner_label}
                </p>
                <p className="mt-0.5 text-[11.5px] text-ink-muted">
                  {business.rating_count > 0 ? `${business.rating_avg.toFixed(1)} from ${business.rating_count} reviews` : "No reviews yet"}
                </p>
              </div>
              <DecisionButtons businessId={business.id} status={business.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
