import { ClipboardList } from "lucide-react";
import { serverApi } from "@/lib/api/server";
import { EmptyState } from "@/components/ui/empty-state";

type Booking = {
  id: string;
  reference: string;
  status: string;
  starts_at: string;
  price_inr: number;
  commission_inr: number;
  business_name: string;
  customer_user_id: string;
};

function inr(value: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export default async function AdminBookings() {
  const result = await serverApi<{ bookings: Booking[] }>("booking.list", { scope: "business" });
  const bookings = result.ok ? result.data.bookings : [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Bookings</h1>
        <p className="mt-1 text-[13.5px] text-ink-muted">Every booking request across the platform, newest first.</p>
      </div>
      {bookings.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No bookings yet" body="When a customer requests a slot it appears here with its status and commission." />
      ) : (
        <ul className="space-y-2">
          {bookings.map((booking) => (
            <li key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-e1">
              <div>
                <p className="text-[13.5px] font-semibold text-ink">
                  {booking.business_name} <span className="font-mono text-[11px] text-ink-muted">{booking.reference}</span>
                </p>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  {new Date(booking.starts_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-semibold text-ink">{inr(booking.price_inr)}</p>
                <p className="text-[11px] text-ink-muted">
                  {booking.status} · commission {inr(booking.commission_inr)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
