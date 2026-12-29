import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { DemoTag } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "About",
  description: "What Arizona is, what this prototype covers, and what it deliberately does not do.",
};

export default function AboutPage() {
  return (
    <div className="container-page py-12">
      <div className="max-w-3xl">
        <DemoTag label="Phase 1 frontend prototype" />
        <h1 className="mt-3 text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-tight text-ink">
          One marketplace instead of six tabs
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
          Arizona is an independent, universal marketplace concept: local businesses, products, food, services,
          freelancers and mobility discovery in one coherent product. The founding premise is that people do not want
          a different app for every errand; they want one place that treats discovery consistently.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          This build is the Phase 1 frontend prototype. It exists so the founder can judge the information
          architecture, the visual system and the journeys before any backend, identity or payment work begins.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">What is real here</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            <li>The interface, routing, state machines and filtering logic.</li>
            <li>Theme handling, keyboard flows and reduced-motion behaviour.</li>
            <li>Local persistence for saved items, cart, requests and applications.</li>
            <li>Typed contracts that a future API can implement unchanged.</li>
          </ul>
        </section>
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">What is simulated</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            <li>Every business, listing, menu, price and rating.</li>
            <li>Requests, confirmations, approvals and moderation actions.</li>
            <li>Verification badges, charts and partner analytics.</li>
            <li>Mobility options and any notion of dispatch.</li>
          </ul>
        </section>
      </div>

      <div className="mt-10 rounded-xl border border-dashed border-line-strong bg-surface-2/60 p-5">
        <h2 className="text-base font-semibold text-ink">Ownership and next steps</h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          Founder: Tanvi Tapase. Backend work (authentication, server-side roles, real listings, payments) is out of
          scope for this phase and requires separate design and approval.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/partner" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
            Partner overview
          </Link>
          <Link href="/help" className="inline-flex h-10 items-center rounded-full border border-line px-4 text-[13px] font-medium text-ink-soft">
            Help centre
          </Link>
        </div>
      </div>

      <div className="mt-12">
        <SectionHeading eyebrow="Notices" title="Legal pages are placeholders" description="Privacy and terms are draft placeholders pending legal review. No compliance claim is made anywhere in this build." />
      </div>
    </div>
  );
}
