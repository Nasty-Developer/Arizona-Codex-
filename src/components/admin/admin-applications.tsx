"use client";

import Link from "next/link";
import { Check, FileCheck2, X } from "lucide-react";
import { useState } from "react";
import { categoryName } from "@/lib/fixtures/categories";
import { cityById } from "@/lib/fixtures/cities";
import { formatDate } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import type { PartnerApplication } from "@/lib/types";
import { ApplicationStatusPill, DemoTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { TextAreaField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

export function AdminApplications() {
  const { applications, setApplicationStatus, hydrated } = useDemo();
  const { announce } = useToast();
  const [rejecting, setRejecting] = useState<PartnerApplication | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-ink">Applications</h1>
        <DemoTag label="Demo queue" />
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        Approve or reject a simulated partner application. Rejection requires a reason, which is shown back on the
        partner dashboard.
      </p>

      <div className="mt-6">
        {!hydrated ? (
          <p className="text-sm text-ink-muted">Loading…</p>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={FileCheck2}
            title="No applications in the demo queue"
            body="Start the six-step partner registration to create one. It will appear here with status pending."
            action={
              <Link href="/partner/register" className="mt-1 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
                Create a demo application
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {applications.map((application) => (
              <li key={application.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-ink">{application.businessName}</p>
                    <ApplicationStatusPill status={application.status} />
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {categoryName(application.categorySlug)} · {application.area}, {cityById(application.cityId).name} ·{" "}
                    {application.businessType} · submitted {application.submittedAt ? formatDate(application.submittedAt) : "not yet"}
                  </p>
                  <p className="mt-1 text-[12px] text-ink-muted">
                    Licence status: simulated, no document is stored or viewed.
                  </p>
                  {application.reviewNote ? (
                    <p className="mt-2 rounded-md border border-line bg-surface-2 px-2 py-1 text-[12px] text-ink-soft">
                      Reviewer note: {application.reviewNote}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {application.status === "pending" ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          setApplicationStatus(application.id, "approved", "Approved in demo");
                          announce(`${application.businessName} approved in the demo`);
                        }}
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                        Approve
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setRejecting(application)}>
                        <X className="size-3.5" aria-hidden="true" />
                        Reject
                      </Button>
                    </>
                  ) : (
                    <span className="text-[12px] text-ink-muted">No action available</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog
        open={Boolean(rejecting)}
        onOpenChange={(open) => {
          if (!open) {
            setRejecting(null);
            setReason("");
            setError(null);
          }
        }}
        title={`Reject ${rejecting?.businessName ?? "application"}`}
        description="A reason is required so the decision is explainable. It is stored in the local audit trail."
        footer={
          <>
            <Button variant="ghost" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (reason.trim().length < 5) {
                  setError("Add a short reason (at least 5 characters).");
                  return;
                }
                if (rejecting) {
                  setApplicationStatus(rejecting.id, "rejected", reason.trim());
                  announce("Application rejected with a reason");
                }
                setRejecting(null);
                setReason("");
                setError(null);
              }}
            >
              Reject application
            </Button>
          </>
        }
      >
        <TextAreaField label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} error={error} hint="Visible to the partner in the demo." />
      </Dialog>
    </div>
  );
}
