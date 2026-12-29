"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { formatInr } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import { Button } from "@/components/ui/button";
import { DemoTag } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

export function CartView() {
  const { cartSummary, setCartQuantity, removeFromCart, clearCart, hydrated } = useDemo();
  const { announce } = useToast();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);

  if (!hydrated) {
    return <div className="container-page py-12 text-sm text-ink-muted">Loading demo cart…</div>;
  }

  if (cartSummary.lines.length === 0 && !placed) {
    return (
      <div className="container-page py-12">
        <h1 className="text-2xl font-semibold text-ink">Cart</h1>
        <div className="mt-6">
          <EmptyState
            icon={ShoppingBag}
            title="Your demo cart is empty"
            body="Products and menu items you add appear here. Checkout is a review screen only: no payment details are requested and nothing is charged."
            action={
              <Link href="/search?kind=product" className="mt-1 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
                Browse products
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-ink">Cart</h1>
        <DemoTag label="No payment, no tax calculation" />
      </div>

      {placed ? (
        <div className="mt-6 rounded-xl border border-success/40 bg-success/5 p-5" role="status">
          <h2 className="text-base font-semibold text-ink">Demo order recorded</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Reference {placed}. Nothing was paid, reserved or shipped. The
            record exists only in this browser session.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/orders" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
              See sample orders
            </Link>
            <Button variant="ghost" onClick={() => setPlaced(null)}>
              Back to cart
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {cartSummary.lines.map((line) => (
              <li key={line.key} className="flex flex-wrap items-start justify-between gap-4 p-4">
                <div className="min-w-0">
                  <Link href={`/product/${line.listing.slug}`} className="text-sm font-medium text-ink hover:underline">
                    {line.label}
                  </Link>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {line.listing.area} · {formatInr(line.unitPriceInr)} each
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-line">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${line.label}`}
                      onClick={() => setCartQuantity(line.key, line.quantity - 1)}
                      className="inline-flex size-9 items-center justify-center rounded-full text-ink-soft hover:text-ink"
                    >
                      <Minus className="size-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-medium text-ink" aria-live="polite">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${line.label}`}
                      onClick={() => setCartQuantity(line.key, line.quantity + 1)}
                      className="inline-flex size-9 items-center justify-center rounded-full text-ink-soft hover:text-ink"
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="min-w-20 text-right text-sm font-semibold text-ink">{formatInr(line.lineTotalInr)}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${line.label} from cart`}
                    onClick={() => {
                      removeFromCart(line.key);
                      announce(`${line.label} removed from cart`);
                    }}
                    className="inline-flex size-9 items-center justify-center rounded-full text-ink-muted hover:text-danger"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="lg:sticky lg:top-36 lg:self-start">
            <div className="rounded-xl border border-line bg-surface p-5 shadow-e2">
              <h2 className="text-base font-semibold text-ink">Order summary</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Subtotal</dt>
                  <dd className="font-medium text-ink">{formatInr(cartSummary.subtotalInr)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Taxes</dt>
                  <dd className="text-ink-muted">Not calculated</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Delivery</dt>
                  <dd className="text-ink-muted">Not quoted</dd>
                </div>
              </dl>
              <p className="mt-3 text-[12px] text-ink-muted">{cartSummary.note}</p>
              <Button className="mt-4 w-full" onClick={() => setReviewOpen(true)}>
                Review demo order
              </Button>
              <Button
                variant="ghost"
                className="mt-2 w-full"
                onClick={() => {
                  clearCart();
                  announce("Demo cart cleared");
                }}
              >
                Clear cart
              </Button>
            </div>
          </aside>
        </div>
      )}

      <Dialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        title="Checkout review (demo)"
        description="This is the end of the flow. No payment method is collected and no order is transmitted."
        footer={
          <>
            <Button variant="ghost" onClick={() => setReviewOpen(false)}>
              Keep browsing
            </Button>
            <Button
              onClick={() => {
                setReviewOpen(false);
                clearCart();
                setPlaced(`AZ-DEMO-${Date.now().toString(36).slice(-5).toUpperCase()}`);
                announce("Demo order recorded. Nothing was charged.");
              }}
            >
              Place demo order
            </Button>
          </>
        }
      >
        <ul className="space-y-1.5">
          {cartSummary.lines.map((line) => (
            <li key={line.key} className="flex justify-between gap-3 text-sm">
              <span className="text-ink-soft">
                {line.label} × {line.quantity}
              </span>
              <span className="font-medium text-ink">{formatInr(line.lineTotalInr)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-line pt-3 text-sm font-semibold text-ink">
          Subtotal {formatInr(cartSummary.subtotalInr)}
        </p>
      </Dialog>
    </div>
  );
}
