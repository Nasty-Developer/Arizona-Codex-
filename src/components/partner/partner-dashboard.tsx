"use client";

import Link from "next/link";
import { ArrowUpRight, BarChart3, CheckCircle2, Clock, Inbox } from "lucide-react";
import { useState } from "react";
import { APPLICATION_STATUS_LABEL } from "@/lib/status";
import { useDemo } from "@/lib/store/demo-store";
import { ApplicationStatusPill, DemoTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListingManager } from "./listing-manager";

const SAMPLE_WEEKS = [
  { label: "W1", views: 42 },
  { label: "W2", views: 58 },
  { label: "W3", views: 51 },
  { label: "W4", views: 74 },
  { label: "W5", views: 66 },
  { label: "W6", views: 88 },
];

export function PartnerDashboard() {
  const { applications, partnerListings, requests } = useDemo();
  const [available, setAvailable] = useState(true);
  const application = applications[0] ?? null;
  const approved = partnerListings.filter((listing) => listing.status === "approved").length;
  const pending = partnerListings.filter((listing) => listing.status === "pending").length;
  const maxViews = Math.max(...SAMPLE_WEEKS.map((week) => week.views));

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-ink">Partner workspace</h1>
            <DemoTag label="Demo workspace" />
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {application ? application.businessName : "No business registered yet"} · onboarding and listing management
            are local demo records.
          </p>
        </div>
        <Link href="/partner/register" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
          Register a business
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Onboarding", value: application ? APPLICATION_STATUS_LABEL[application.status] : "Not started", icon: CheckCircle2 },
          { label: "Listings", value: `${partnerListings.length} total`, icon: Inbox },
          { label: "Awaiting review", value: `${pending} pending`, icon: Clock },
          { label: "Demo inquiries", value: `${requests.length}`, icon: BarChart3 },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-line bg-surface p-4 shadow-e1">
              <span className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-surface-2">
                <Icon className="size-4 text-ink-soft" aria-hidden="true" />
              </span>
              <p className="mt-3 text-lg font-semibold text-ink">{card.value}</p>
              <p className="text-[12px] text-ink-muted">{card.label}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] [&>*]:min-w-0">
        <div className="space-y-6">
          <ListingManager />

          <section aria-labelledby="analytics-heading" className="rounded-xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="analytics-heading" className="text-base font-semibold text-ink">
                Sample analytics
              </h2>
              <DemoTag label="Synthetic figures" />
            </div>
            <p className="mt-1 text-[12px] text-ink-muted">
              Weekly listing views from a fabricated series. No analytics provider is connected and these numbers mean
              nothing.
            </p>
            <div className="mt-4 flex h-36 items-end gap-2" role="img" aria-label="Sample weekly views: 42, 58, 51, 74, 66 and 88">
              {SAMPLE_WEEKS.map((week) => (
                <div key={week.label} className="flex flex-1 flex-col items-center gap-1.5">
                  <div
                    className="w-full rounded-t-md bg-accent/25"
                    style={{ height: `${Math.round((week.views / maxViews) * 100)}%` }}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] text-ink-muted">{week.label}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">Onboarding status</h2>
            {application ? (
              <>
                <div className="mt-2 flex items-center gap-2">
                  <ApplicationStatusPill status={application.status} />
                  <span className="text-[12px] text-ink-muted">Stage {application.stage} of 6</span>
                </div>
                <p className="mt-2 text-[13px] text-ink-muted">
                  {application.businessName} · {application.area}
                </p>
                {application.reviewNote ? (
                  <p className="mt-2 rounded-md border border-line bg-surface-2 p-2 text-[12px] text-ink-soft">
                    Reviewer note: {application.reviewNote}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-2 text-[13px] text-ink-muted">Start the six-step preview to see onboarding states.</p>
            )}
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">Availability</h2>
            <p className="mt-1 text-[12px] text-ink-muted">Shown as a simulated state on listings.</p>
            <label className="mt-3 flex items-center justify-between gap-3 text-sm">
              <span className="text-ink-soft">Accepting demo requests</span>
              <input
                type="checkbox"
                checked={available}
                onChange={(event) => setAvailable(event.target.checked)}
                className="size-4 accent-[var(--accent)]"
                aria-label="Accepting demo requests"
              />
            </label>
            <p className="mt-2 text-[12px] font-medium text-ink-soft">{available ? "Open (demo)" : "Paused (demo)"}</p>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">Publishing rules</h2>
            <ul className="mt-2 space-y-1.5 text-[12px] text-ink-muted">
              <li>Approved: {approved} listing(s) visible in discovery.</li>
              <li>Pending and rejected listings stay out of public views.</li>
              <li>Editing an approved listing sends it back to review.</li>
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/partner/requests" className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12px] font-medium text-ink-soft hover:text-ink">
                Request queue
              </Link>
              <Link href="/admin/listings" className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12px] font-medium text-ink-soft hover:text-ink">
                Admin moderation
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <p className="mt-6 flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
        <Button variant="ghost" size="sm" onClick={() => setAvailable((prev) => !prev)}>
          Toggle demo availability
        </Button>
        Nothing here is billed. A 2% commission on eligible completed transactions is a proposed future model only.
      </p>
    </div>
  );
}
