"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientApi } from "@/lib/api/browser";

export function AddOffering({ businessId }: { businessId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12.5px] font-medium text-ink-soft">
        Add a product or service
      </button>
    );
  }

  return (
    <form
      className="mt-3 grid gap-2 rounded-xl border border-line bg-surface-2/60 p-3 sm:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        const form = new FormData(event.currentTarget);
        const result = await clientApi("business.offering.create", {
          business_id: businessId,
          kind: String(form.get("kind") ?? "service"),
          name: String(form.get("name") ?? ""),
          price_inr: Number(form.get("price_inr") ?? 0),
          price_unit: String(form.get("price_unit") ?? ""),
          duration_min: Number(form.get("duration_min") ?? 0) || undefined,
        });
        setBusy(false);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setOpen(false);
        router.refresh();
      }}
    >
      <input name="name" required minLength={2} placeholder="Name" className="h-9 rounded-lg border border-line bg-surface px-2.5 text-[13px] text-ink" />
      <select name="kind" className="h-9 rounded-lg border border-line bg-surface px-2 text-[13px] text-ink">
        <option value="service">Service</option>
        <option value="product">Product</option>
      </select>
      <input name="price_inr" type="number" min={0} required placeholder="Price (₹)" className="h-9 rounded-lg border border-line bg-surface px-2.5 text-[13px] text-ink" />
      <input name="price_unit" placeholder="per visit" className="h-9 rounded-lg border border-line bg-surface px-2.5 text-[13px] text-ink" />
      <input name="duration_min" type="number" min={0} placeholder="Duration (min)" className="h-9 rounded-lg border border-line bg-surface px-2.5 text-[13px] text-ink" />
      <div className="flex items-center gap-2">
        <button type="submit" disabled={busy} className="inline-flex h-9 items-center rounded-full bg-accent px-3 text-[12.5px] font-semibold text-accent-ink disabled:opacity-60">
          {busy ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-[12.5px] text-ink-muted">
          Cancel
        </button>
      </div>
      {error ? <p role="alert" className="text-[12px] text-danger sm:col-span-2">{error}</p> : null}
    </form>
  );
}
