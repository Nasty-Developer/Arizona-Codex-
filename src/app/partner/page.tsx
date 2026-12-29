import type { Metadata } from "next";
import Link from "next/link";
import { BadgeIndianRupee, ClipboardCheck, ListChecks, Store } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { DemoTag } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "For partners",
  description: "How listing a business on Arizona is intended to work, and what this prototype does not do.",
};

const STEPS = [
  { icon: Store, title: "Describe the business", body: "Type, category, sample city and service area. No licence, ID or banking detail." },
  { icon: ListChecks, title: "Add a listing", body: "Category-specific fields, indicative price and availability, saved as a draft." },
  { icon: ClipboardCheck, title: "Wait for review", body: "Submitted listings stay pending until the admin demo approves them." },
  { icon: BadgeIndianRupee, title: "Understand the model", body: "Free listing today. A 2% commission on eligible completed transactions is a proposal, not a live fee." },
];

export default function PartnerPage() {
  return (
    <div className="container-page py-12">
      <div className="max-w-3xl">
        <DemoTag label="Partner surfaces are demo-only" />
        <h1 className="mt-3 text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-tight text-ink">
          List a local business without a sales call
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          Arizona is designed so a small business can describe itself once, publish a listing, and be found across
          search, category and city views. This page explains the intended flow and the parts that are deliberately not
          built yet.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/partner/register" className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-[13px] font-semibold text-accent-ink">
            Start a demo registration
          </Link>
          <Link href="/partner/dashboard" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[13px] font-medium text-ink-soft">
            Open the workspace
          </Link>
        </div>
      </div>

      <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <li key={step.title} className="rounded-xl border border-line bg-surface p-5 shadow-e1">
              <span className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-surface-2">
                <Icon className="size-4 text-ink-soft" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-[15px] font-semibold text-ink">{step.title}</h2>
              <p className="mt-1 text-sm text-ink-muted">{step.body}</p>
            </li>
          );
        })}
      </ol>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">What a partner gets</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            <li>A listing that appears in search, category and city discovery once approved.</li>
            <li>One queue for demo inquiries, with explicit states.</li>
            <li>Availability and listing edits without re-onboarding.</li>
          </ul>
        </section>
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">What is explicitly not built</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            <li>No subscription purchase, billing, payout or financial onboarding.</li>
            <li>No licence, identity or document upload or verification.</li>
            <li>No earnings guarantee, ranking guarantee or traffic promise.</li>
          </ul>
        </section>
      </div>

      <div className="mt-12">
        <SectionHeading
          eyebrow="Regulated categories"
          title="Some categories may require licensing later"
          description="Repairs, health, food and transport can be regulated. This prototype shows licence status only as a simulated state and never asks for a document."
        />
      </div>
    </div>
  );
}
