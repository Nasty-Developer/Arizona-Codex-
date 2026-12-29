"use client";

import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { useDemo } from "@/lib/store/demo-store";
import type { ListingKind } from "@/lib/types";
import { DetailShell } from "./detail-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

/**
 * Detail view for listings created in the partner demo workspace.
 *
 * Those records live in this browser only, so they are resolved on the client.
 * Public fixture listings are rendered on the server instead.
 */
export function LocalDetail({ slug, kind }: { slug: string; kind: ListingKind }) {
  const { allListings, hydrated } = useDemo();
  const listing = allListings.find((item) => item.slug === slug && item.kind === kind);

  if (!listing) {
    return (
      <div className="container-page py-16">
        {hydrated ? (
          <EmptyState
            icon={FileQuestion}
            title="This listing is not available"
            body="It may have been archived, rejected in moderation, or never existed. Only approved listings appear in public discovery."
            action={
              <Button variant="secondary" onClick={() => history.back()}>
                Go back
              </Button>
            }
          />
        ) : (
          <p className="text-sm text-ink-muted">Loading demo listing…</p>
        )}
        <p className="mt-6 text-center text-[12px] text-ink-muted">
          <Link href="/discover" className="font-medium text-accent underline-offset-2 hover:underline">
            Browse discovery instead
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      {listing.status !== "approved" ? (
        <div className="container-page pt-6">
          <p className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-[12px] font-medium text-warning">
            Preview only. This listing is {listing.status} and does not appear in public discovery or search.
          </p>
        </div>
      ) : null}
      <DetailShell listing={listing} reviews={[]} related={[]} />
    </div>
  );
}
