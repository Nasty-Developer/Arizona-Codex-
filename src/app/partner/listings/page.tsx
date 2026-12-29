import type { Metadata } from "next";
import Link from "next/link";
import { currentUser, serverApi } from "@/lib/api/server";
import { AddOffering } from "@/components/partner/add-offering";
import { EditOffering } from "@/components/partner/edit-offering";

export const metadata: Metadata = { title: "Manage listings" };

type Mine = {
  businesses: Array<{
    id: string; name: string; slug: string; status: string;
    offerings: Array<{ id: string; name: string; kind: string; price_inr: number; price_unit: string; status: string }>;
  }>;
};

export default async function PartnerListingsPage() {
  const user = await currentUser();
  if (!user) {
    return (
      <div className="container-page py-16 text-center">
        <p className="text-[14px] text-ink-muted">Sign in to manage listings.</p>
        <Link href="/login?next=/partner/listings" className="mt-3 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
          Sign in
        </Link>
      </div>
    );
  }

  const result = await serverApi<Mine>("business.mine");
  const businesses = result.ok ? result.data.businesses : [];

  return (
    <div className="container-page py-12">
      <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold text-ink">Listings and offerings</h1>
      <p className="mt-1.5 text-[13.5px] text-ink-muted">Products and services you add appear on your public page immediately after approval.</p>

      {businesses.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line-strong bg-surface/60 p-8 text-center text-[13.5px] text-ink-muted">
          No business yet. <Link href="/partner/register" className="font-medium text-accent underline-offset-2 hover:underline">Register one</Link>.
        </p>
      ) : (
        <div className="mt-7 space-y-5">
          {businesses.map((business) => (
            <section key={business.id} className="rounded-2xl border border-line bg-surface p-5 shadow-e1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] font-bold text-ink">
                  {business.name} <span className="ml-1 rounded-full border border-line px-2 py-0.5 text-[11px] font-medium capitalize text-ink-muted">{business.status}</span>
                </h2>
                <AddOffering businessId={business.id} />
              </div>
              {business.offerings.length === 0 ? (
                <p className="mt-3 text-[13px] text-ink-muted">Nothing listed yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {business.offerings.map((offering) => (
                    <li key={offering.id} className="flex flex-wrap items-start justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium text-ink">{offering.name}</p>
                        <p className="text-[11.5px] capitalize text-ink-muted">{offering.kind} · {offering.status}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="shrink-0 text-[13px] font-semibold text-ink">
                          ₹{offering.price_inr.toLocaleString("en-IN")}
                          {offering.price_unit ? <span className="ml-1 text-[11px] font-normal text-ink-muted">{offering.price_unit}</span> : null}
                        </p>
                        <EditOffering offering={offering} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
