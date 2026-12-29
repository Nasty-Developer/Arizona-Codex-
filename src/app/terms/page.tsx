import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms (draft)",
  description: "Draft terms placeholder for the Arizona prototype.",
};

export default function TermsPage() {
  return (
    <div className="container-page py-12">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-warning/40 bg-warning/10 px-3 py-1 text-[12px] font-medium text-warning">
          <AlertTriangle className="size-3.5" aria-hidden="true" />
          Draft placeholder, pending legal review
        </p>
        <h1 className="mt-4 text-3xl font-semibold text-ink">Terms of use (draft)</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          This page is a structural placeholder and is not a set of terms. Nothing here creates a contract, an offer, a
          booking, a fee or a commitment of any kind.
        </p>

        <h2 className="mt-8 text-base font-semibold text-ink">Prototype status</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Arizona is in a pre-launch frontend prototype. All listings, prices, ratings, reviews, availability,
          confirmations and analytics are synthetic demonstration data.
        </p>

        <h2 className="mt-6 text-base font-semibold text-ink">No transactions</h2>
        <p className="mt-2 text-sm text-ink-muted">
          No order, booking, payment, hire or ride can be created. No commission is charged. A 2% commission on eligible
          completed marketplace transactions is described on the partner pages as a proposed future business model, not
          a live fee.
        </p>

        <h2 className="mt-6 text-base font-semibold text-ink">Partner content</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Partner registrations, listings and moderation outcomes in this build are local demo records. Regulated
          categories may require licensing in a real product; optional document uploads would not guarantee approval.
        </p>

        <p className="mt-8 text-[12px] text-ink-muted">
          Real terms must be drafted before launch, covering acceptable use, partner obligations, liability, dispute
          resolution, governing law and grievance officer details.
        </p>
      </div>
    </div>
  );
}
