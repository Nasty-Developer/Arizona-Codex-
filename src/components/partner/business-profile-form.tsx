"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientApi } from "@/lib/api/browser";

export type EditableBusiness = {
  id: string;
  name: string;
  description?: string;
  area?: string;
  address?: string;
  phone?: string;
};

export function BusinessProfileForm({ business }: { business: EditableBusiness }) {
  const router = useRouter();
  const [name, setName] = useState(business.name);
  const [description, setDescription] = useState(business.description ?? "");
  const [area, setArea] = useState(business.area ?? "");
  const [address, setAddress] = useState(business.address ?? "");
  const [phone, setPhone] = useState(business.phone ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2 || description.trim().length < 30 || address.trim().length < 5) {
      setError("Business name, description (at least 30 characters) and address are required.");
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    const result = await clientApi("business.update", {
      business_id: business.id,
      name: name.trim(),
      description: description.trim(),
      area: area.trim(),
      address: address.trim(),
      phone: phone.trim(),
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setMessage("Business profile saved.");
    router.refresh();
  }

  return (
    <form onSubmit={(event) => void save(event)} className="space-y-3 rounded-2xl border border-line bg-surface p-5 shadow-e1">
      <h2 className="text-[15px] font-bold text-ink">{business.name}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-[12px] font-medium text-ink">Business name
          <input className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-[13px]" required minLength={2} maxLength={120} value={name} onChange={e => setName(e.target.value)} />
        </label>
        <label className="text-[12px] font-medium text-ink">Service area
          <input className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-[13px]" maxLength={80} value={area} onChange={e => setArea(e.target.value)} />
        </label>
        <label className="text-[12px] font-medium text-ink sm:col-span-2">Address
          <input className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-[13px]" required minLength={5} maxLength={300} value={address} onChange={e => setAddress(e.target.value)} />
        </label>
        <label className="text-[12px] font-medium text-ink">Contact phone
          <input className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-[13px]" type="tel" maxLength={30} value={phone} onChange={e => setPhone(e.target.value)} />
        </label>
        <label className="text-[12px] font-medium text-ink sm:col-span-2">Description
          <textarea className="mt-1 min-h-28 w-full rounded-xl border border-line bg-surface px-3 py-2 text-[13px]" required minLength={30} maxLength={2000} value={description} onChange={e => setDescription(e.target.value)} />
        </label>
      </div>
      {error && <p role="alert" className="text-[12px] text-danger">{error}</p>}
      {message && <p role="status" className="text-[12px] text-success">{message}</p>}
      <button type="submit" disabled={busy} className="min-h-10 rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink disabled:opacity-60">
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
