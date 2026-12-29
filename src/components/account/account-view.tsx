"use client";

import Link from "next/link";
import { Bookmark, ClipboardList, LogOut, ShoppingBag, UserRound } from "lucide-react";
import { SAMPLE_ORDERS } from "@/lib/fixtures/orders";
import { cityById } from "@/lib/fixtures/cities";
import { formatDate } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import { Button } from "@/components/ui/button";
import { DemoTag } from "@/components/ui/badge";
import { RoleSwitcher } from "@/components/layout/role-switcher";
import { useToast } from "@/components/ui/toast";

export function AccountView() {
  const { signedIn, setSignedIn, savedIds, cartSummary, requests, cityId, role } = useDemo();
  const { announce } = useToast();
  const city = cityById(cityId);

  if (!signedIn) {
    return (
      <div className="container-page py-14">
        <div className="mx-auto max-w-md rounded-xl border border-line bg-surface p-6 shadow-e2">
          <span className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface-2">
            <UserRound className="size-5 text-ink-soft" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-xl font-semibold text-ink">Demo entry</h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            This is not a real sign-in. No email, password or OTP is collected, and nothing is verified. Entering the
            demo only unlocks the customer screens in this browser.
          </p>
          <DemoTag className="mt-3" label="Not authentication" />
          <Button
            className="mt-5 w-full"
            onClick={() => {
              setSignedIn(true);
              announce("Demo session started. This is not real authentication.");
            }}
          >
            Enter demo as customer
          </Button>
          <p className="mt-3 text-[12px] text-ink-muted">
            Phase 2 will replace this with real identity and server-side role checks.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Your demo account</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Previewing as {role} · sample city {city.name} · session started {formatDate(new Date().toISOString())}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setSignedIn(false);
            announce("Signed out of the demo session");
          }}
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign out of demo
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/saved", label: "Saved items", value: savedIds.length, icon: Bookmark },
          { href: "/cart", label: "Cart lines", value: cartSummary.itemCount, icon: ShoppingBag },
          { href: "/requests", label: "Requests", value: requests.length, icon: ClipboardList },
          { href: "/orders", label: "Sample orders", value: SAMPLE_ORDERS.length, icon: ShoppingBag },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.href} href={card.href} className="rounded-xl border border-line bg-surface p-4 transition-shadow hover:shadow-e2">
              <span className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-surface-2">
                <Icon className="size-4 text-ink-soft" aria-hidden="true" />
              </span>
              <p className="mt-3 text-2xl font-semibold text-ink">{card.value}</p>
              <p className="text-[13px] text-ink-muted">{card.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px] [&>*]:min-w-0">
        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="text-lg font-semibold text-ink">
            Recent activity
          </h2>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {requests.slice(0, 3).map((request) => (
              <li key={request.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">{request.listingTitle}</p>
                  <p className="text-[12px] text-ink-muted">{formatDate(request.createdAt)} · {request.status}</p>
                </div>
                <Link href="/requests" className="text-[12px] font-medium text-accent underline-offset-2 hover:underline">
                  View
                </Link>
              </li>
            ))}
            {requests.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-ink-muted">
                No requests yet.{" "}
                <Link href="/discover" className="font-medium text-accent underline-offset-2 hover:underline">
                  Browse demo listings
                </Link>
              </li>
            ) : null}
          </ul>

          <div className="mt-6 rounded-xl border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">Preferences</h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              Theme, city and role live in Settings. Everything is stored in this browser only.
            </p>
            <Link href="/settings" className="mt-2 inline-flex text-[13px] font-medium text-accent underline-offset-2 hover:underline">
              Open settings
            </Link>
          </div>
        </section>

        <div className="space-y-4">
          <RoleSwitcher />
          <div className="rounded-xl border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">Partner workspace</h2>
            <p className="mt-1 text-[13px] text-ink-muted">Register a business and manage demo listings.</p>
            <Link href="/partner/dashboard" className="mt-2 inline-flex text-[13px] font-medium text-accent underline-offset-2 hover:underline">
              Open partner dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
