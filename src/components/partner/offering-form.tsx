"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { clientApi } from "@/lib/api/browser";
import { Button } from "@/components/ui/button";

export function OfferingForm({ businessId }: { businessId: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("per visit");
  const [kind, setKind] = useState<"product" | "service">("service");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const result = await clientApi("business.offering.create", {
      business_id: businessId,
      kind,
      name,
      price_inr: Number(price),
      price_unit: unit,
    });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setName("");
    setPrice("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-surface-2/50 p-3">
      <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Add a service</p>
      <div className="mt-2 space-y-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          minLength={2}
          placeholder="Name"
          className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-[12.5px] text-ink"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
            type="number"
            min={0}
            placeholder="Price (INR)"
            className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-[12.5px] text-ink"
          />
          <select value={kind} onChange={(event) => setKind(event.target.value as "product" | "service")} className="h-9 w-full rounded-lg border border-line bg-surface px-2 text-[12.5px] text-ink">
            <option value="service">Service</option>
            <option value="product">Product</option>
          </select>
        </div>
        <input
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
          placeholder="per visit"
          className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-[12.5px] text-ink"
        />
        {error ? <p className="text-[11.5px] text-danger">{error}</p> : null}
        <Button type="submit" size="sm" disabled={busy} className="w-full">
          {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
          {busy ? "Saving" : "Add service"}
        </Button>
      </div>
    </form>
  );
}
