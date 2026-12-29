import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy (draft)",
  description: "Draft privacy placeholder for the Arizona prototype.",
};

export default function PrivacyPage() {
  return (
    <div className="container-page py-12">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-warning/40 bg-warning/10 px-3 py-1 text-[12px] font-medium text-warning">
          <AlertTriangle className="size-3.5" aria-hidden="true" />
          Draft placeholder, pending legal review
        </p>
        <h1 className="mt-4 text-3xl font-semibold text-ink">Privacy notice (draft)</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          This page is a structural placeholder. It is not a privacy policy and must not be relied on. It exists so the
          route, typography and footer wiring are in place before legal review.
        </p>

        <h2 className="mt-8 text-base font-semibold text-ink">What this prototype stores</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Saved listing IDs, demo cart contents, request and application records, your selected sample city and your
          theme preference are stored in the local storage of this browser. Free-text notes you type are kept in memory only
          and are not written to storage.
        </p>

        <h2 className="mt-6 text-base font-semibold text-ink">What it does not do</h2>
        <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
          <li>No account, password, OTP or identity document is collected.</li>
          <li>No device location is requested.</li>
          <li>No analytics, advertising or third-party tracking script is included.</li>
          <li>No data is transmitted to a server, because no backend is connected in this phase.</li>
        </ul>

        <p className="mt-8 text-[12px] text-ink-muted">
          A real privacy notice must be written before launch, covering lawful basis, retention, deletion, processor
          list, cross-border transfer and grievance contact.
        </p>
      </div>
    </div>
  );
}
