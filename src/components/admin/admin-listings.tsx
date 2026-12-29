"use client";

import Link from "next/link";
import { Archive, Check, PackageCheck, X } from "lucide-react";
import { useState } from "react";
import { formatPriceWithUnit } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import type { Listing } from "@/lib/types";
import { DemoTag, ListingStatusPill } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { TextAreaField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { DETAIL_PATH } from "@/components/listings/listing-card";

export function AdminListings() {
  const { partnerListings, setListingStatus, hydrated } = useDemo();
  const { announce } = useToast();
  const [rejecting, setRejecting] = useState<Listing | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const visible = partnerListings.filter((listing) => filter === "all" || listing.status === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-ink">Listing moderation</h1>
        <DemoTag label="Demo queue" />
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        Approving a listing publishes it to discovery and search. Rejecting keeps it out and shows the reason to the
        partner.
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter listings by status">
        {(["all", "pending", "approved", "rejected"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
            className={`h-8 rounded-full px-3 text-[12px] transition-colors ${
              filter === option ? "bg-ink text-canvas" : "border border-line text-ink-soft hover:text-ink"
            }`}
          >
            {option === "all" ? "All" : option}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {!hydrated ? (
          <p className="text-sm text-ink-muted">Loading…</p>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={PackageCheck}
            title={partnerListings.length === 0 ? "Nothing to moderate yet" : "No listings in this state"}
            body={
              partnerListings.length === 0
                ? "Listings created in the partner workspace appear here for approval before they become public."
                : "Switch the filter, or submit a listing from the partner workspace."
            }
            action={
              <Link href="/partner/listings" className="mt-1 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
                Open partner listings
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {visible.map((listing) => (
              <li key={listing.slug} className="flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-ink">{listing.title}</p>
                    <ListingStatusPill status={listing.status} />
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {listing.area} · {formatPriceWithUnit(listing.priceInr, listing.priceUnit)} · {listing.kind}
                  </p>
                  <p className="mt-1 line-clamp-1 text-[13px] text-ink-soft">{listing.tagline}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Link
                    href={`${DETAIL_PATH[listing.kind]}/${listing.slug}`}
                    className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12px] font-medium text-ink-soft hover:text-ink"
                  >
                    Preview
                  </Link>
                  {listing.status === "pending" ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          setListingStatus(listing.slug, "approved", "Approved in demo");
                          announce(`${listing.title} approved and now visible in discovery`);
                        }}
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                        Approve
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setRejecting(listing)}>
                        <X className="size-3.5" aria-hidden="true" />
                        Reject
                      </Button>
                    </>
                  ) : null}
                  {listing.status === "approved" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setListingStatus(listing.slug, "archived", "Archived in demo");
                        announce("Listing archived and removed from discovery");
                      }}
                    >
                      <Archive className="size-3.5" aria-hidden="true" />
                      Archive
                    </Button>
                  ) : null}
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
        title={`Reject ${rejecting?.title ?? "listing"}`}
        description="The reason is stored in the local audit trail and shown to the partner."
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
                  setListingStatus(rejecting.slug, "rejected", reason.trim());
                  announce("Listing rejected with a reason");
                }
                setRejecting(null);
                setReason("");
                setError(null);
              }}
            >
              Reject listing
            </Button>
          </>
        }
      >
        <TextAreaField label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} error={error} />
      </Dialog>
    </div>
  );
}
