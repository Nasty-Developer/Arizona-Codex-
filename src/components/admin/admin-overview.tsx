"use client";

import Link from "next/link";
import { Activity, FileCheck2, Inbox, PackageCheck } from "lucide-react";
import { formatDate } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import { DemoTag, ListingStatusPill } from "@/components/ui/badge";

export function AdminOverview() {
  const { applications, partnerListings, requests, moderation, hydrated } = useDemo();
  const pendingListings = partnerListings.filter((listing) => listing.status === "pending").length;
  const pendingApplications = applications.filter((application) => application.status === "pending").length;
  const openRequests = requests.filter((request) => request.status === "submitted" || request.status === "reviewing").length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-ink">Overview</h1>
        <DemoTag label="Synthetic data" />
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        Founder intent is a single administrator initially. The counts below come from your local demo activity, not a
        production queue.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Applications pending", value: pendingApplications, href: "/admin/applications", icon: FileCheck2 },
          { label: "Listings pending", value: pendingListings, href: "/admin/listings", icon: PackageCheck },
          { label: "Open requests", value: openRequests, href: "/admin/requests", icon: Inbox },
          { label: "Audit entries", value: moderation.length, href: "/admin/reports", icon: Activity },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="rounded-xl border border-line bg-surface p-4 transition-shadow hover:shadow-e2">
              <span className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-surface-2">
                <Icon className="size-4 text-ink-soft" aria-hidden="true" />
              </span>
              <p className="mt-3 text-2xl font-semibold text-ink">{card.value}</p>
              <p className="text-[12px] text-ink-muted">{card.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="timeline-heading">
          <h2 id="timeline-heading" className="text-base font-semibold text-ink">
            Activity timeline
          </h2>
          <p className="text-[12px] text-ink-muted">Every moderation and submission action is recorded locally.</p>
          {!hydrated ? (
            <p className="mt-3 text-sm text-ink-muted">Loading…</p>
          ) : moderation.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-line-strong bg-surface-2/60 p-4 text-sm text-ink-muted">
              No activity yet. Submit a partner application or approve a listing to generate audit entries.
            </p>
          ) : (
            <ol className="mt-3 space-y-2">
              {moderation.slice(0, 8).map((event) => (
                <li key={event.id} className="rounded-lg border border-line bg-surface p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[13px] font-medium text-ink">{event.entityLabel}</p>
                    <span className="text-[11px] text-ink-muted">{formatDate(event.at)}</span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {event.action} by {event.actor} · {event.entityType}
                    {event.reason ? ` · ${event.reason}` : ""}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="queue-heading">
          <h2 id="queue-heading" className="text-base font-semibold text-ink">
            Pending listings
          </h2>
          <p className="text-[12px] text-ink-muted">Pending and rejected listings never appear in public discovery.</p>
          {partnerListings.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-line-strong bg-surface-2/60 p-4 text-sm text-ink-muted">
              No partner listings yet.{" "}
              <Link href="/partner/register" className="font-medium text-accent underline-offset-2 hover:underline">
                Create one
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {partnerListings.slice(0, 6).map((listing) => (
                <li key={listing.slug} className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-ink">{listing.title}</p>
                    <p className="text-[11px] text-ink-muted">{listing.area}</p>
                  </div>
                  <ListingStatusPill status={listing.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
