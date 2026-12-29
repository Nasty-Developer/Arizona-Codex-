"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientApi } from "@/lib/api/browser";

type Offering = { id: string; name: string; price_inr: number; status: string };

/** Updates an existing provider-owned offering through the server-authorized Base44 API. */
export function EditOffering({ offering }: { offering: Offering }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(offering.name);
  const [price, setPrice] = useState(String(offering.price_inr));
  const [status, setStatus] = useState(offering.status === "inactive" ? "inactive" : "active");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrice = Number(price);
    if (name.trim().length < 2 || !Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 10_000_000) {
      setError("Enter a name and a valid price between ₹0 and ₹1,00,00,000.");
      return;
    }
    setBusy(true);
    setError(null);
    const result = await clientApi("business.offering.update", {
      offering_id: offering.id,
      name: name.trim(),
      price_inr: parsedPrice,
      status,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setEditing(false);
    router.refresh();
  }

  return (
    <div className="mt-2 sm:mt-0">
      {!editing ? (
        <button type="button" onClick={() => setEditing(true)} className="min-h-9 rounded-full border border-line px-3 text-[12px] font-semibold text-ink-soft hover:text-ink">
          Edit service
        </button>
      ) : (
        <form onSubmit={(event) => void save(event)} className="grid min-w-[220px] gap-2 rounded-xl border border-line bg-surface-2 p-3">
          <label className="text-[12px] font-medium text-ink">
            Service name
            <input required minLength={2} maxLength={140} value={name} onChange={event => setName(event.target.value)} className="mt-1 h-9 w-full rounded-md border border-line bg-surface px-2 text-[13px]" />
          </label>
          <label className="text-[12px] font-medium text-ink">
            Price (INR)
            <input type="number" min={0} max={10000000} step={1} required value={price} onChange={event => setPrice(event.target.value)} className="mt-1 h-9 w-full rounded-md border border-line bg-surface px-2 text-[13px]" />
          </label>
          <label className="text-[12px] font-medium text-ink">
            Availability
            <select value={status} onChange={event => setStatus(event.target.value)} className="mt-1 h-9 w-full rounded-md border border-line bg-surface px-2 text-[13px]">
              <option value="active">Active</option>
              <option value="inactive">Paused</option>
            </select>
          </label>
          {error && <p role="alert" className="text-[12px] text-danger">{error}</p>}
          <div className="flex gap-2">
            <button disabled={busy} type="submit" className="min-h-9 rounded-full bg-accent px-3 text-[12px] font-semibold text-accent-ink disabled:opacity-50">{busy ? "Saving…" : "Save"}</button>
            <button disabled={busy} type="button" onClick={() => setEditing(false)} className="min-h-9 rounded-full border border-line px-3 text-[12px] font-medium text-ink-soft">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
