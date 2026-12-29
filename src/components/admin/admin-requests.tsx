"use client";

import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { categoryName } from "@/lib/fixtures/categories";
import { cityById } from "@/lib/fixtures/cities";
import { formatDate } from "@/lib/format";
import { REQUEST_TRANSITIONS } from "@/lib/status";
import { useDemo } from "@/lib/store/demo-store";
import { DemoTag, RequestStatusPill } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

const LABEL: Record<string, string> = {
  submitted: "Start reviewing",
  reviewing: "Mark matched",
  matched: "Close",
  draft: "Submit",
};

export function AdminRequests() {
  const { requests, setRequestStatus, allListings, hydrated } = useDemo();
  const { announce } = useToast();

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-ink">Customer requests</h1>
        <DemoTag label="Demo queue" />
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        Move a request through its states, or match it to a demo listing. There is no email or WhatsApp transmission
        anywhere in this flow.
      </p>

      <div className="mt-6">
        {!hydrated ? (
          <p className="text-sm text-ink-muted">Loading…</p>
        ) : requests.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No requests in the queue"
            body="Requests arrive from listing pages, the help centre and the assistant preview. Create one to see the queue work."
            action={
              <Link href="/help" className="mt-1 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
                Create a demo request
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {requests.map((request) => {
              const nextStates = REQUEST_TRANSITIONS[request.status];
              const suggestion = allListings.find(
                (listing) => listing.categorySlug === request.categorySlug && listing.status === "approved",
              );
              return (
                <li key={request.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{request.listingTitle}</p>
                      <RequestStatusPill status={request.status} />
                    </div>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      {categoryName(request.categorySlug)} · {cityById(request.cityId).name} · {formatDate(request.createdAt)}
                    </p>
                    {request.note ? <p className="mt-1 max-w-xl text-[13px] text-ink-soft">{request.note}</p> : null}
                    {suggestion ? (
                      <p className="mt-1 text-[12px] text-ink-muted">
                        Suggested match:{" "}
                        <Link href={`/service/${suggestion.slug}`} className="font-medium text-accent underline-offset-2 hover:underline">
                          {suggestion.title}
                        </Link>
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {nextStates.map((state) => (
                      <Button
                        key={state}
                        size="sm"
                        variant={state === "closed" ? "outline" : "secondary"}
                        onClick={() => {
                          setRequestStatus(request.id, state);
                          announce(`Request moved to ${state}`);
                        }}
                      >
                        {LABEL[request.status] ?? state}
                      </Button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
