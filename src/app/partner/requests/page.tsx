import type { Metadata } from "next";
import Link from "next/link";
import { currentUser, serverApi } from "@/lib/api/server";
import { ReplyForm } from "@/components/partner/reply-form";
import { BookingStatusActions } from "@/components/listings/booking-status-actions";

export const metadata: Metadata = { title: "Bookings and enquiries" };

type Enquiries = { enquiries: Array<{ id: string; subject: string; message: string; status: string; response: string; contact_email: string; created_date: string }> };
type Bookings = { bookings: Array<{ id: string; reference: string; starts_at: string; status: string; price_inr: number }> };

export default async function PartnerRequestsPage() {
  const user = await currentUser();
  if (!user) {
    return (
      <div className="container-page py-16 text-center">
        <p className="text-[14px] text-ink-muted">Sign in to see requests.</p>
        <Link href="/login?next=/partner/requests" className="mt-3 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
          Sign in
        </Link>
      </div>
    );
  }

  const [enquiriesResult, bookingsResult] = await Promise.all([
    serverApi<Enquiries>("enquiry.list", { scope: "business" }),
    serverApi<Bookings>("booking.list", { scope: "business" }),
  ]);
  const enquiries = enquiriesResult.ok ? enquiriesResult.data.enquiries : [];
  const bookings = bookingsResult.ok ? bookingsResult.data.bookings : [];

  return (
    <div className="container-page py-12">
      <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold text-ink">Requests</h1>
      <p className="mt-1.5 text-[13.5px] text-ink-muted">Enquiries and bookings for your businesses, newest first.</p>

      <section className="mt-7">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Enquiries ({enquiries.length})</h2>
        <div className="mt-3 space-y-3">
          {enquiries.length === 0 ? <p className="text-[13px] text-ink-muted">No enquiries yet.</p> : null}
          {enquiries.map((enquiry) => (
            <article key={enquiry.id} className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13.5px] font-semibold text-ink">{enquiry.subject || "Enquiry"}</p>
                <span className="rounded-full border border-line px-2 py-0.5 text-[11px] capitalize text-ink-muted">{enquiry.status}</span>
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">{enquiry.message}</p>
              {enquiry.response ? (
                <p className="mt-2 rounded-lg bg-surface-2 px-3 py-2 text-[12.5px] text-ink-soft">Your reply: {enquiry.response}</p>
              ) : (
                <ReplyForm enquiryId={enquiry.id} />
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Bookings ({bookings.length})</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-surface shadow-e1">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <thead className="bg-surface-2/60 text-[11px] uppercase tracking-wide text-ink-muted">
              <tr><th className="px-4 py-2.5">Reference</th><th className="px-4 py-2.5">Starts</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5 text-right">Value</th><th className="px-4 py-2.5">Manage</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {bookings.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-ink-muted">No bookings yet.</td></tr>
              ) : null}
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="px-4 py-2.5 font-mono text-[12px] text-ink-soft">{booking.reference}</td>
                  <td className="px-4 py-2.5 text-ink-muted">{new Date(booking.starts_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td className="px-4 py-2.5 capitalize text-ink-soft">{booking.status}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-ink">₹{booking.price_inr.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-2.5"><BookingStatusActions bookingId={booking.id} status={booking.status} actor="provider" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
