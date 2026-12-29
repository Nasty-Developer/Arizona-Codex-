"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { formatInr } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import type { Listing } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { CheckboxField, TextAreaField } from "@/components/ui/field";
import { DemoTag } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

export function AddToCartButton({ listing }: { listing: Listing }) {
  const { addToCart } = useDemo();
  const { announce } = useToast();
  const [added, setAdded] = useState(false);

  return (
    <Button
      size="lg"
      onClick={() => {
        addToCart(listing.id, 1);
        setAdded(true);
        announce(`${listing.title} added to the demo cart`);
        window.setTimeout(() => setAdded(false), 2000);
      }}
    >
      {added ? <Check className="size-4" aria-hidden="true" /> : <ShoppingBag className="size-4" aria-hidden="true" />}
      {added ? "Added to demo cart" : "Add to demo cart"}
    </Button>
  );
}

type RequestKind = "service" | "brief" | "general";

export function RequestButton({
  listing,
  kind = "service",
  label,
}: {
  listing: Listing;
  kind?: RequestKind;
  label?: string;
}) {
  const { createRequest } = useDemo();
  const { announce } = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit() {
    if (!acknowledged) {
      setError("Please confirm you understand this is a demo request.");
      return;
    }
    if (note.trim().length < 10) {
      setError("Add a short description (at least 10 characters).");
      return;
    }
    createRequest({
      kind,
      listingSlug: listing.slug,
      listingTitle: listing.title,
      categorySlug: listing.categorySlug,
      note,
    });
    setConfirmed(true);
    setError(null);
    announce("Demo request created. It appears under Requests.");
  }

  return (
    <>
      <Button size="lg" variant="secondary" onClick={() => setOpen(true)}>
        {label ?? "Request a quote"}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setConfirmed(false);
            setNote("");
            setAcknowledged(false);
            setError(null);
          }
        }}
        title={confirmed ? "Request recorded locally" : `Request: ${listing.title}`}
        description={
          confirmed
            ? "This request exists only in this browser. Nothing was emailed, messaged or dispatched."
            : "Describe the work in general terms. Do not include an address, ID number or contact details: this prototype does not need them."
        }
        footer={
          confirmed ? (
            <Button onClick={() => setOpen(false)}>Close</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submit}>Send demo request</Button>
            </>
          )
        }
      >
        {confirmed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <DemoTag label="Demo confirmation" />
              <span className="text-[12px] text-ink-muted">Status: submitted</span>
            </div>
            <p className="text-sm text-ink-soft">
              {listing.title} · {listing.area}. You can follow the status in Requests, and the same entry appears in the
              admin demo queue.
            </p>
            <p className="rounded-md border border-line bg-surface-2 p-3 text-[13px] text-ink-muted">
              Indicative price: {listing.priceInr === null ? "quote on request" : formatInr(listing.priceInr)}. No
              commitment is created by sending this.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <TextAreaField
              label={kind === "brief" ? "Project brief" : "What do you need?"}
              hint="Kept in memory only. It is never written to storage."
              value={note}
              onChange={(event) => setNote(event.target.value)}
              error={error}
              placeholder={kind === "brief" ? "A four-page site for a small studio, content ready." : "Two split units, one not cooling well."}
            />
            <CheckboxField
              label="I understand this is a simulated request"
              description="No provider receives it, and no booking or payment is created."
              checked={acknowledged}
              onChange={setAcknowledged}
            />
          </div>
        )}
      </Dialog>
    </>
  );
}
