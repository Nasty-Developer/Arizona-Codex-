"use client";

import Link from "next/link";
import { BookmarkX } from "lucide-react";
import { useDemo } from "@/lib/store/demo-store";
import { ListingCard } from "@/components/listings/listing-card";
import { EmptyState } from "@/components/ui/empty-state";

export function SavedView() {
  const { savedListings, hydrated } = useDemo();

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-semibold text-ink">Saved items</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Saved IDs persist in this browser. Nothing is synced, and no account is involved.
      </p>

      <div className="mt-6">
        {!hydrated ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-72 animate-pulse rounded-xl border border-line bg-surface-2" />
            ))}
          </div>
        ) : savedListings.length === 0 ? (
          <EmptyState
            icon={BookmarkX}
            title="Nothing saved yet"
            body="Use the bookmark control on any listing card. Saved items stay on this device and can be cleared from Settings."
            action={
              <Link href="/discover" className="mt-1 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
                Browse demo listings
              </Link>
            }
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedListings.map((listing) => (
              <li key={listing.id}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
