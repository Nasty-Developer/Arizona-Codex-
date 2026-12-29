"use client";

import { useState } from "react";
import { BarChart3, Flag } from "lucide-react";
import { formatDate } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import { DemoTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const SAMPLE_REPORTS = [
  { id: "rep_1", subject: "Listing looks like a duplicate", target: "Fixlane Appliance Repair", age: "2026-12-18T09:00:00.000Z", severity: "low" },
  { id: "rep_2", subject: "Price shown seems stale", target: "Copperline Home Care", age: "2026-12-19T12:30:00.000Z", severity: "medium" },
  { id: "rep_3", subject: "Category feels wrong for this listing", target: "Marine Bakehouse", age: "2026-12-21T15:10:00.000Z", severity: "low" },
];

const CATEGORY_HEALTH = [
  { name: "Home services", listings: 4, reports: 1 },
  { name: "Repairs", listings: 4, reports: 1 },
  { name: "Food", listings: 6, reports: 1 },
  { name: "Shopping", listings: 10, reports: 0 },
  { name: "Creative", listings: 7, reports: 0 },
];

export function AdminReports() {
  const { moderation, hydrated } = useDemo();
  const { announce } = useToast();
  const [triaged, setTriaged] = useState<string[]>([]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-ink">Reports</h1>
        <DemoTag label="Synthetic" />
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        Sample report triage and category health. Nothing here is a real complaint, and no user submitted it.
      </p>

      <section aria-labelledby="triage-heading" className="mt-6">
        <h2 id="triage-heading" className="text-base font-semibold text-ink">
          Report triage
        </h2>
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {SAMPLE_REPORTS.map((report) => {
            const done = triaged.includes(report.id);
            return (
              <li key={report.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex size-8 items-center justify-center rounded-full border border-line bg-surface-2">
                    <Flag className="size-3.5 text-ink-soft" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-ink">{report.subject}</p>
                    <p className="text-[12px] text-ink-muted">
                      {report.target} · {formatDate(report.age)} · severity {report.severity}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={done ? "ghost" : "secondary"}
                  disabled={done}
                  onClick={() => {
                    setTriaged((prev) => [...prev, report.id]);
                    announce("Report marked as triaged in the demo");
                  }}
                >
                  {done ? "Triaged" : "Mark triaged"}
                </Button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="health-heading" className="mt-8">
        <h2 id="health-heading" className="text-base font-semibold text-ink">
          Category health
        </h2>
        <ul className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
          {CATEGORY_HEALTH.map((row) => (
            <li key={row.name} className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 last:border-b-0">
              <span className="text-[13px] text-ink-soft">{row.name}</span>
              <span className="flex items-center gap-3 text-[12px] text-ink-muted">
                <span>{row.listings} listings</span>
                <span>{row.reports} reports</span>
                <span className="inline-flex items-center gap-1">
                  <BarChart3 className="size-3" aria-hidden="true" />
                  sample
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="audit-heading" className="mt-8">
        <h2 id="audit-heading" className="text-base font-semibold text-ink">
          Local audit trail
        </h2>
        <p className="text-[12px] text-ink-muted">Every moderation action taken in this browser, newest first.</p>
        {!hydrated ? (
          <p className="mt-3 text-sm text-ink-muted">Loading…</p>
        ) : moderation.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-line-strong bg-surface-2/60 p-4 text-sm text-ink-muted">
            No audit entries yet.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[520px] text-left text-[12px]">
              <thead className="bg-surface-2 text-ink-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">When</th>
                  <th scope="col" className="px-3 py-2 font-medium">Entity</th>
                  <th scope="col" className="px-3 py-2 font-medium">Action</th>
                  <th scope="col" className="px-3 py-2 font-medium">Actor</th>
                  <th scope="col" className="px-3 py-2 font-medium">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-surface">
                {moderation.map((event) => (
                  <tr key={event.id}>
                    <td className="px-3 py-2 text-ink-muted">{formatDate(event.at)}</td>
                    <td className="px-3 py-2 text-ink-soft">{event.entityLabel}</td>
                    <td className="px-3 py-2 text-ink-soft">{event.action}</td>
                    <td className="px-3 py-2 text-ink-muted">{event.actor}</td>
                    <td className="px-3 py-2 text-ink-muted">{event.reason ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
