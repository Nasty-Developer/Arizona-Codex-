"use client";

import Link from "next/link";
import { Archive, Eye, Pencil, Plus, Send } from "lucide-react";
import { useState } from "react";
import { CATEGORIES } from "@/lib/fixtures/categories";
import { CITIES, cityById } from "@/lib/fixtures/cities";
import { formatPriceWithUnit } from "@/lib/format";
import { nextStatuses, LISTING_TRANSITIONS } from "@/lib/status";
import { useDemo } from "@/lib/store/demo-store";
import type { CategorySlug, Listing, ModerationStatus, PriceUnit } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ListingStatusPill, DemoTag } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { DETAIL_PATH } from "@/components/listings/listing-card";

const UNITS: PriceUnit[] = ["visit", "hour", "item", "project", "person", "plate"];

interface Draft {
  title: string;
  tagline: string;
  description: string;
  categorySlug: CategorySlug;
  cityId: string;
  area: string;
  price: string;
  priceUnit: PriceUnit;
}

const EMPTY_DRAFT: Draft = {
  title: "",
  tagline: "",
  description: "",
  categorySlug: "home-services",
  cityId: "mumbai",
  area: "Mill Quarter",
  price: "",
  priceUnit: "visit",
};

export function ListingManager() {
  const { partnerListings, createListing, updateListing, setListingStatus, cityId } = useDemo();
  const { announce } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [draft, setDraft] = useState<Draft>({ ...EMPTY_DRAFT, cityId, area: cityById(cityId).areas[0] ?? "Mill Quarter" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function startCreate() {
    setEditing(null);
    setDraft({ ...EMPTY_DRAFT, cityId, area: cityById(cityId).areas[0] ?? "Mill Quarter" });
    setErrors({});
    setOpen(true);
  }

  function startEdit(listing: Listing) {
    setEditing(listing);
    setDraft({
      title: listing.title,
      tagline: listing.tagline,
      description: listing.description,
      categorySlug: listing.categorySlug,
      cityId: listing.cityId,
      area: listing.area,
      price: listing.priceInr === null ? "" : String(listing.priceInr),
      priceUnit: listing.priceUnit ?? "visit",
    });
    setErrors({});
    setOpen(true);
  }

  function save() {
    const next: Record<string, string> = {};
    if (draft.title.trim().length < 3) next.title = "At least three characters.";
    if (draft.tagline.trim().length < 8) next.tagline = "Add a short descriptive line.";
    if (draft.description.trim().length < 20) next.description = "Add a longer description.";
    const numeric = Number(draft.price);
    if (!draft.price || Number.isNaN(numeric) || numeric <= 0) next.price = "Enter a price above zero.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (editing) {
      updateListing(editing.slug, {
        title: draft.title.trim(),
        tagline: draft.tagline.trim(),
        description: draft.description.trim(),
        categorySlug: draft.categorySlug,
        cityId: draft.cityId,
        area: draft.area,
        priceInr: numeric,
        priceUnit: draft.priceUnit,
        // Editing an approved listing sends it back for review.
        status: editing.status === "approved" ? "pending" : editing.status,
      });
      announce("Listing updated. Approved listings return to pending review.");
    } else {
      const slug = `${draft.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString(36).slice(-4)}`;
      const listing: Listing = {
        id: `lst_local_${Date.now().toString(36)}`,
        slug,
        kind: "service",
        title: draft.title.trim(),
        tagline: draft.tagline.trim(),
        categorySlug: draft.categorySlug,
        cityId: draft.cityId,
        area: draft.area,
        priceInr: numeric,
        priceMaxInr: null,
        priceUnit: draft.priceUnit,
        rating: null,
        availability: "available",
        tags: [draft.categorySlug],
        description: draft.description.trim(),
        highlights: ["Created in the partner demo workspace"],
        schematic: {
          tint: CATEGORIES.find((item) => item.slug === draft.categorySlug)?.tint ?? ["#1B3358", "#2E5480"],
          glyph: draft.title.trim().slice(0, 3).toUpperCase(),
        },
        status: "draft",
        featured: false,
        businessSlug: null,
        createdAt: new Date().toISOString(),
      };
      createListing(listing, {
        entityType: "listing",
        entityId: slug,
        entityLabel: listing.title,
        action: "submit",
        reason: null,
        actor: "partner",
      });
      announce("Draft listing created. Submit it for review when ready.");
    }
    setOpen(false);
  }

  function move(listing: Listing, status: ModerationStatus) {
    setListingStatus(listing.slug, status, status === "pending" ? "Submitted for review" : null);
    announce(
      status === "pending"
        ? "Listing submitted for review. Approve it in the admin demo to publish."
        : "Listing archived. It no longer appears in discovery.",
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Listings</h2>
          <p className="text-[13px] text-ink-muted">
            Draft, pending, approved, rejected and archived states are enforced by one state machine.
          </p>
        </div>
        <Button onClick={startCreate}>
          <Plus className="size-4" aria-hidden="true" />
          New demo listing
        </Button>
      </div>

      <div className="mt-4">
        {partnerListings.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="No listings in this demo workspace yet"
            body="Create a listing to see the moderation flow. New listings stay in draft until you submit them, and stay pending until the admin demo approves them."
            action={
              <Button className="mt-1" onClick={startCreate}>
                Create a listing
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {partnerListings.map((listing) => {
              const allowed = nextStatuses(LISTING_TRANSITIONS, listing.status);
              return (
                <li key={listing.slug} className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{listing.title}</p>
                      <ListingStatusPill status={listing.status} />
                    </div>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      {CATEGORIES.find((item) => item.slug === listing.categorySlug)?.name} · {listing.area},{" "}
                      {cityById(listing.cityId).name} · {formatPriceWithUnit(listing.priceInr, listing.priceUnit)}
                    </p>
                    <p className="mt-1 line-clamp-1 text-[13px] text-ink-soft">{listing.tagline}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`${DETAIL_PATH[listing.kind]}/${listing.slug}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[12px] font-medium text-ink-soft hover:text-ink"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      Preview
                    </Link>
                    <Button variant="secondary" size="sm" onClick={() => startEdit(listing)}>
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </Button>
                    {allowed.includes("pending") ? (
                      <Button size="sm" onClick={() => move(listing, "pending")}>
                        <Send className="size-3.5" aria-hidden="true" />
                        Submit
                      </Button>
                    ) : null}
                    {allowed.includes("archived") ? (
                      <Button variant="outline" size="sm" onClick={() => move(listing, "archived")}>
                        <Archive className="size-3.5" aria-hidden="true" />
                        Archive
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={editing ? "Edit demo listing" : "New demo listing"}
        description="Validation runs on save. Nothing is published until the admin demo approves it."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{editing ? "Save changes" : "Create draft"}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField label="Listing name" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} error={errors.title} />
          <TextField label="Short line" value={draft.tagline} onChange={(event) => setDraft({ ...draft, tagline: event.target.value })} error={errors.tagline} />
          <SelectField
            label="Category"
            value={draft.categorySlug}
            onChange={(event) => setDraft({ ...draft, categorySlug: event.target.value as CategorySlug })}
          >
            {CATEGORIES.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </SelectField>
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              label="City"
              value={draft.cityId}
              onChange={(event) => setDraft({ ...draft, cityId: event.target.value, area: cityById(event.target.value).areas[0] ?? "" })}
            >
              {CITIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </SelectField>
            <SelectField label="Area" value={draft.area} onChange={(event) => setDraft({ ...draft, area: event.target.value })}>
              {cityById(draft.cityId).areas.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </SelectField>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Indicative price (INR)"
              type="number"
              min={1}
              value={draft.price}
              onChange={(event) => setDraft({ ...draft, price: event.target.value })}
              error={errors.price}
            />
            <SelectField label="Price unit" value={draft.priceUnit} onChange={(event) => setDraft({ ...draft, priceUnit: event.target.value as PriceUnit })}>
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  per {unit}
                </option>
              ))}
            </SelectField>
          </div>
          <TextAreaField
            label="Description"
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
            error={errors.description}
          />
          <DemoTag label="Demo workspace" />
        </div>
      </Dialog>
    </div>
  );
}
