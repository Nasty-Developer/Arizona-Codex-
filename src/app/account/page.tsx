import type { Metadata } from "next";
import Link from "next/link";
import { Bell, Bookmark, CalendarCheck, UserRound } from "lucide-react";
import { currentUser, serverApi } from "@/lib/api/server";
import { toListing } from "@/lib/data/catalog";
import type { BusinessCard } from "@/lib/api/types";
import { ListingCard } from "@/components/listings/listing-card";
import { LogoutButton } from "@/components/auth/logout-button";
import { BookingStatusActions } from "@/components/listings/booking-status-actions";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "My account" };

type Booking = {
  id: string;
  reference: string;
  status: string;
  starts_at: string;
  price_inr: number;
  business_name: string;
  business_slug: string;
};

type Notification = { id: string; title: string; body: string; kind: string; read_at: string | null; created_date: string };

function inr(value: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export default async function AccountPage() {
  const user = await currentUser();

  if (!user) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-6 text-center shadow-e1">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent">
            <UserRound className="size-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-lg font-bold text-ink">Sign in to see your account</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
            Bookings, enquiries, saved businesses and notifications all live against your account.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/login" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
              Sign in
            </Link>
            <Link href="/register" className="inline-flex h-10 items-center rounded-full border border-line px-4 text-[13px] font-medium text-ink-soft hover:text-ink">
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [bookings, saved, notifications] = await Promise.all([
    serverApi<{ bookings: Booking[] }>("booking.list", { scope: "customer" }),
    serverApi<{ results: BusinessCard[] }>("saved.list"),
    serverApi<{ notifications: Notification[]; unread: number }>("notification.list"),
  ]);

  const bookingRows = bookings.ok ? bookings.data.bookings : [];
  const savedRows = saved.ok ? saved.data.results.map(toListing) : [];
  const notificationRows = notifications.ok ? notifications.data.notifications.slice(0, 8) : [];

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Hello, {user.full_name.split(" ")[0]}</h1>
          <p className="mt-1 text-[13.5px] text-ink-muted">
            {user.email} · {user.role.replace("_", " ")}
            {user.email_verified ? "" : " · email not verified"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {user.role === "admin" ? (
            <Link href="/admin" className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12.5px] font-medium text-ink-soft hover:text-ink">
              Admin
            </Link>
          ) : null}
          <Link href="/partner/dashboard" className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[12.5px] font-medium text-ink-soft hover:text-ink">
            Business dashboard
          </Link>
          <LogoutButton />
        </div>
      </div>

      {!user.email_verified ? (
        <p className="mt-4 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2 text-[12.5px] text-warning">
          Verify your email to unlock bookings.{" "}
          <Link href="/verify" className="font-semibold underline underline-offset-2">
            Verify now
          </Link>
        </p>
      ) : null}

      <section aria-labelledby="bookings-heading" className="mt-8">
        <h2 id="bookings-heading" className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <CalendarCheck className="size-4 text-accent" aria-hidden="true" />
          Bookings
        </h2>
        {bookingRows.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              icon={CalendarCheck}
              title="No bookings yet"
              body="Find a business you like and request a slot. Your requests and their status show up here."
              action={
                <Link href="/discover" className="mt-2 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
                  Browse businesses
                </Link>
              }
            />
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {bookingRows.map((booking) => (
              <li key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-e1">
                <div>
                  <p className="text-[13.5px] font-semibold text-ink">
                    <Link href={`/business/${booking.business_slug}`} className="hover:underline">
                      {booking.business_name}
                    </Link>{" "}
                    <span className="font-mono text-[11px] text-ink-muted">{booking.reference}</span>
                  </p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {new Date(booking.starts_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-semibold text-ink">{inr(booking.price_inr)}</p>
                  <p className="text-[11px] uppercase tracking-wide text-ink-muted">{booking.status.replace("_", " ")}</p>
                  <div className="mt-2"><BookingStatusActions bookingId={booking.id} status={booking.status} actor="customer" /></div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="saved-heading" className="mt-10">
        <h2 id="saved-heading" className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <Bookmark className="size-4 text-accent" aria-hidden="true" />
          Saved businesses
        </h2>
        {savedRows.length === 0 ? (
          <p className="mt-2 text-[13px] text-ink-muted">Nothing saved yet. Use the bookmark on any card.</p>
        ) : (
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedRows.map((listing) => (
              <li key={listing.id}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="notifications-heading" className="mt-10">
        <h2 id="notifications-heading" className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <Bell className="size-4 text-accent" aria-hidden="true" />
          Notifications
        </h2>
        {notificationRows.length === 0 ? (
          <p className="mt-2 text-[13px] text-ink-muted">Nothing yet. Booking and enquiry updates arrive here.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {notificationRows.map((notification) => (
              <li key={notification.id} className="p-3">
                <p className="text-[13px] font-semibold text-ink">
                  {notification.title}
                  {notification.read_at ? null : <span className="ml-2 rounded-full bg-accent px-1.5 text-[10px] font-semibold text-accent-ink">new</span>}
                </p>
                <p className="mt-0.5 text-[12.5px] text-ink-muted">{notification.body}</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">{new Date(notification.created_date).toLocaleDateString("en-IN")}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
