"use client";

import Link from "next/link";
import { ClipboardList, Info } from "lucide-react";
import { categoryName } from "@/lib/fixtures/categories";
import { cityById } from "@/lib/fixtures/cities";
import { formatDate } from "@/lib/format";
import { REQUEST_TRANSITIONS } from "@/lib/status";
import { useDemo } from "@/lib/store/demo-store";
import { RequestStatusPill } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

export function RequestsView() {
  const { requests, setRequestStatus, hydrated } = useDemo();
  const { announce } = useToast();

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-semibold text-ink">Requests</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Every request here is local to this browser. Nothing was emailed, messaged or dispatched to a provider.
      </p>

      <div className="mt-6">
        {!hydrated ? (
          <p className="text-sm text-ink-muted">Loading requests…</p>
        ) : requests.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No requests yet"
            body="Requests are created from a listing detail page, the help centre, or the assistant preview. They appear in the admin demo queue too."
            action={
              <Link href="/help" className="mt-1 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
                Request assistance
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3">
            {requests.map((request) => {
              const nextStates = REQUEST_TRANSITIONS[request.status];
              return (
                <li key={request.id} className="rounded-xl border border-line bg-surface p-4 shadow-e1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">{request.listingTitle}</p>
                        <RequestStatusPill status={request.status} />
                      </div>
                      <p className="mt-1 text-[12px] text-ink-muted">
                        {categoryName(request.categorySlug)} · {cityById(request.cityId).name} · {formatDate(request.createdAt)} ·{" "}
                        {request.kind} request
                      </p>
                      {request.note ? <p className="mt-2 max-w-2xl text-[13px] text-ink-soft">{request.note}</p> : null}
                      {!request.note ? (
                        <p className="mt-2 text-[12px] text-ink-muted">
                          Notes are kept in memory only, so they are cleared after a reload. Status is preserved.
                        </p>
                      ) : null}
                    </div>
                    {nextStates.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {nextStates
                          .filter((state) => state === "closed")
                          .map((state) => (
                            <Button
                              key={state}
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setRequestStatus(request.id, state);
                                announce("Request closed");
                              }}
                            >
                              Close request
                            </Button>
                          ))}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="mt-6 flex items-start gap-2 rounded-md border border-dashed border-line-strong bg-surface-2/60 p-3 text-[12px] text-ink-muted">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Status changes you make here also move the same entry in the admin demo, because both read the same local state.
      </p>
    </div>
  );
}
