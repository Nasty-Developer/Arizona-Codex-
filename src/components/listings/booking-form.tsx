"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarClock, CheckCircle2, Loader2, Send } from "lucide-react";
import { clientApi } from "@/lib/api/browser";
import { Button } from "@/components/ui/button";

type Offering = { id: string; name: string; price_inr: number; price_unit: string; duration_min: number | null };

function inr(value: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function defaultSlot(): string {
  const date = new Date(Date.now() + 1000 * 60 * 60 * 24);
  date.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T10:00`;
}

export function BookingForm({
  businessId,
  businessName,
  offerings,
  signedIn,
  emailVerified,
}: {
  businessId: string;
  businessName: string;
  offerings: Offering[];
  signedIn: boolean;
  emailVerified: boolean;
}) {
  const [offeringId, setOfferingId] = useState(offerings[0]?.id ?? "");
  const [slot, setSlot] = useState(defaultSlot);
  const [partySize, setPartySize] = useState(1);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const selected = offerings.find((offering) => offering.id === offeringId);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const result = await clientApi<{ booking: { reference: string; starts_at: string } }>("booking.create", {
      business_id: businessId,
      offering_id: offeringId || undefined,
      starts_at: new Date(slot).toISOString(),
      party_size: partySize,
      notes,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setConfirmation(result.data.booking.reference);
    setNotes("");
  }

  if (confirmation) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-e1">
        <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
          <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
          Request sent
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
          {businessName} has been notified. Your reference is{" "}
          <span className="font-mono text-[12px] font-semibold text-ink">{confirmation}</span>. You can follow the status
          from your account.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/account" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
            View my bookings
          </Link>
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="inline-flex h-10 items-center rounded-full border border-line px-4 text-[13px] font-medium text-ink-soft hover:text-ink"
          >
            Book another slot
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-5 shadow-e1">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
        <CalendarClock className="size-4 text-accent" aria-hidden="true" />
        Request a booking
      </p>

      {!signedIn ? (
        <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
          <Link href="/login" className="font-medium text-accent underline-offset-2 hover:underline">
            Sign in
          </Link>{" "}
          or{" "}
          <Link href="/register" className="font-medium text-accent underline-offset-2 hover:underline">
            create an account
          </Link>{" "}
          to request a booking. It takes a minute.
        </p>
      ) : !emailVerified ? (
        <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
          Verify your email address to unlock bookings.{" "}
          <Link href="/verify" className="font-medium text-accent underline-offset-2 hover:underline">
            Resend verification
          </Link>
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {offerings.length > 0 ? (
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Service</span>
              <select
                value={offeringId}
                onChange={(event) => setOfferingId(event.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink"
              >
                {offerings.map((offering) => (
                  <option key={offering.id} value={offering.id}>
                    {offering.name} — {inr(offering.price_inr)} {offering.price_unit}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Date and time</span>
              <input
                type="datetime-local"
                value={slot}
                min={new Date().toISOString().slice(0, 16)}
                onChange={(event) => setSlot(event.target.value)}
                required
                className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">People</span>
              <input
                type="number"
                min={1}
                max={50}
                value={partySize}
                onChange={(event) => setPartySize(Number(event.target.value))}
                className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Notes (optional)</span>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Anything the business should know"
              className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 text-[13px] text-ink"
            />
          </label>

          {selected ? (
            <p className="text-[12px] text-ink-muted">
              {inr(selected.price_inr)} {selected.price_unit}
              {selected.duration_min ? ` · about ${selected.duration_min} minutes` : ""} · 2% platform commission is recorded in sandbox mode
            </p>
          ) : null}

          {error ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">{error}</p> : null}

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {busy ? "Sending request" : "Request booking"}
          </Button>
        </div>
      )}
    </form>
  );
}

export function EnquiryForm({ businessId, signedIn }: { businessId: string; signedIn: boolean }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const result = await clientApi<{ enquiry: { reference: string } }>("enquiry.create", {
      business_id: businessId,
      message,
      subject: "Enquiry from Arizona",
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setSent(result.data.enquiry.reference);
    setMessage("");
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-5 shadow-e1">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
        <Send className="size-4 text-accent" aria-hidden="true" />
        Ask a question
      </p>
      {!signedIn ? (
        <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
          <Link href="/login" className="font-medium text-accent underline-offset-2 hover:underline">
            Sign in
          </Link>{" "}
          to message this business. Their reply lands in your account.
        </p>
      ) : sent ? (
        <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
          Sent. Reference <span className="font-mono text-[12px] font-semibold text-ink">{sent}</span>. The business reply
          appears in your notifications.
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={3}
            minLength={10}
            maxLength={2000}
            required
            placeholder="What would you like to know?"
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-[13px] text-ink"
          />
          {error ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">{error}</p> : null}
          <Button type="submit" variant="outline" disabled={busy} className="w-full">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {busy ? "Sending" : "Send enquiry"}
          </Button>
        </div>
      )}
    </form>
  );
}
