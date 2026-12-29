"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientApi } from "@/lib/api/browser";
import { allowedBookingStatuses, BOOKING_ACTION_LABEL, type BookingActor, type BookingStatus } from "@/lib/booking-actions";

/** Calls the real booking API; never simulates a state transition locally. */
export function BookingStatusActions({
  bookingId,
  status,
  actor,
}: {
  bookingId: string;
  status: string;
  actor: BookingActor;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<BookingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const nextStatuses = allowedBookingStatuses(status, actor);
  if (nextStatuses.length === 0) return null;

  async function update(next: BookingStatus) {
    if (busy) return;
    if (next === "cancelled" || next === "declined") {
      if (!window.confirm(next === "cancelled" ? "Cancel this booking?" : "Decline this booking?")) return;
    }
    setBusy(next);
    setError(null);
    const result = await clientApi<{ booking: { status: string } }>("booking.updateStatus", {
      booking_id: bookingId,
      status: next,
    });
    setBusy(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex min-w-36 flex-col items-start gap-2">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Booking status actions">
        {nextStatuses.map((next) => (
          <button
            key={next}
            type="button"
            disabled={busy !== null}
            onClick={() => void update(next)}
            className={
              "inline-flex min-h-9 items-center justify-center rounded-full border px-3 text-[12px] font-semibold disabled:cursor-wait disabled:opacity-50 " +
              (next === "confirmed" || next === "completed"
                ? "border-accent bg-accent text-accent-ink"
                : "border-line bg-surface text-ink-soft hover:text-ink")
            }
          >
            {busy === next ? "Updating…" : BOOKING_ACTION_LABEL[next]}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="text-[12px] text-danger">{error}</p>}
    </div>
  );
}
