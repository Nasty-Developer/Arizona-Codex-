import Link from "next/link";
import { FileCheck2 } from "lucide-react";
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
  created_date: string;
  description: string;
};

export default async function AdminApplications() {
  const result = await serverApi<{ businesses: Business[] }>("admin.businesses", { status: "pending" });
  const businesses = result.ok ? result.data.businesses : [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Applications</h1>
        <p className="mt-1 text-[13.5px] text-ink-muted">New listings stay invisible to the public until you approve them.</p>
      </div>

      {businesses.length === 0 ? (
        <EmptyState icon={FileCheck2} title="Nothing waiting" body="Every submitted listing has been reviewed. New applications appear here automatically." />
      ) : (
        <ul className="space-y-3">
          {businesses.map((business) => (
            <li key={business.id} className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-ink">{business.name}</p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {business.category_slug} · {business.area}, {business.city}
                  </p>
                  <p className="mt-1 text-[12px] text-ink-muted">{business.owner_label}</p>
                  <p className="mt-2 line-clamp-2 max-w-2xl text-[12.5px] leading-relaxed text-ink-muted">{business.description}</p>
                  <Link href={`/business/${business.slug}`} className="mt-2 inline-block text-[12px] font-medium text-accent underline-offset-2 hover:underline">
                    Preview listing
                  </Link>
                </div>
                <DecisionButtons businessId={business.id} status={business.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
