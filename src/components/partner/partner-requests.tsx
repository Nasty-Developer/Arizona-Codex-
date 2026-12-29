"use client";

import Link from "next/link";
import { Inbox } from "lucide-react";
import { categoryName } from "@/lib/fixtures/categories";
import { cityById } from "@/lib/fixtures/cities";
import { formatDate } from "@/lib/format";
import { REQUEST_TRANSITIONS } from "@/lib/status";
import { useDemo } from "@/lib/store/demo-store";
import { RequestStatusPill, DemoTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

const LABEL: Record<string, string> = {
  submitted: "Start reviewing",
  reviewing: "Mark matched",
  matched: "Close",
};

export function PartnerRequests() {
  const { requests, setRequestStatus, hydrated } = useDemo();
  const { announce } = useToast();

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-ink">Request queue</h1>
        <DemoTag label="Local demo records" />
      </div>
      <p className="mt-1 max-w-2xl text-sm text-ink-muted">
        Requests created anywhere in the prototype land here and in the admin demo. No customer contact details exist,
        because none were collected.
      </p>

      <div className="mt-6">
        {!hydrated ? (
          <p className="text-sm text-ink-muted">Loading queue…</p>
        ) : requests.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="The queue is empty"
            body="Send a request from a listing page or the help centre to see how the queue behaves."
            action={
              <Link href="/discover" className="mt-1 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
                Browse listings
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {requests.map((request) => {
              const nextStates = REQUEST_TRANSITIONS[request.status];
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
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {nextStates
                      .filter((state) => state !== "draft")
                      .map((state) => (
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
