import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { currentUser, serverApi } from "@/lib/api/server";
import { toListing } from "@/lib/data/catalog";
import type { BusinessCard } from "@/lib/api/types";
import { ListingCard } from "@/components/listings/listing-card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Saved" };

export default async function SavedPage() {
  const user = await currentUser();
  if (!user) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={Bookmark}
          title="Sign in to keep a shortlist"
          body="Saved businesses are stored against your account so they follow you between devices."
          action={
            <Link href="/login" className="mt-2 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
              Sign in
            </Link>
          }
        />
      </div>
    );
  }

  const result = await serverApi<{ results: BusinessCard[] }>("saved.list");
  const items = result.ok ? result.data.results.map(toListing) : [];

  return (
    <div className="container-page py-10">
      <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Saved</h1>
      <p className="mt-1 text-[13.5px] text-ink-muted">{items.length} {items.length === 1 ? "business" : "businesses"} in your shortlist.</p>
      {items.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Bookmark}
            title="Nothing saved yet"
            body="Use the bookmark on any card to keep it here."
            action={
              <Link href="/discover" className="mt-2 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
                Browse businesses
              </Link>
            }
          />
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((listing) => (
            <li key={listing.id}>
              <ListingCard listing={listing} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
