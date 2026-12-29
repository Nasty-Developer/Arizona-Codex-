"use client";

import Link from "next/link";
import { CheckCircle2, LifeBuoy } from "lucide-react";
import { useState } from "react";
import { CATEGORIES } from "@/lib/fixtures/categories";
import { REQUEST_STATUS_ORDER, REQUEST_STATUS_LABEL } from "@/lib/status";
import { useDemo } from "@/lib/store/demo-store";
import type { CategorySlug } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { DemoTag } from "@/components/ui/badge";
import { SelectField, TextAreaField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

const FAQS = [
  {
    q: "I cannot find a business I know exists",
    a: "Send a sample request below. In this prototype it is stored in your browser and appears in the admin demo queue, which is how the real matching flow is expected to work.",
  },
  {
    q: "How do I know a price is accurate?",
    a: "You do not, and this build does not claim it is. Every price is a synthetic sample in INR. Real pricing would come from partner listings in a later phase.",
  },
  {
    q: "Can I trust the ratings?",
    a: "No. They are generated demo values. Cards label them as sample ratings and review text is marked as illustrative.",
  },
  {
    q: "How do I remove my demo data?",
    a: "Open Settings and use Reset demo data. That clears saved items, cart, requests, applications and theme preference from this browser.",
  },
  {
    q: "Why can I not book or pay?",
    a: "Phase 1 is deliberately frontend only. Payments, bookings and identity verification need separate design, legal review and founder approval.",
  },
];

export function HelpView() {
  const { createRequest, cityId } = useDemo();
  const { announce } = useToast();
  const [category, setCategory] = useState<CategorySlug>("home-services");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ title: string } | null>(null);

  function submit() {
    if (description.trim().length < 12) {
      setError("Describe what you are looking for in at least a sentence.");
      return;
    }
    const title = `${CATEGORIES.find((c) => c.slug === category)?.name ?? "Help"} request`;
    createRequest({ kind: "general", listingSlug: null, listingTitle: title, categorySlug: category, note: description });
    setError(null);
    setConfirmation({ title });
    setDescription("");
    announce("Sample request submitted. Track it under Requests.");
  }

  return (
    <div className="container-page py-10">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(1.6rem,3.4vw,2.2rem)] font-semibold text-ink">Help centre</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Answers for the prototype, and a way to record a request when nothing in the demo data fits. No email,
          WhatsApp or external message is sent from here.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px] [&>*]:min-w-0">
        <div>
          <h2 className="text-lg font-semibold text-ink">Common questions</h2>
          <div className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink">
                  {faq.q}
                  <span aria-hidden="true" className="text-ink-muted transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-ink-muted">{faq.a}</p>
              </details>
            ))}
          </div>

          <h2 className="mt-8 text-lg font-semibold text-ink">How a request moves</h2>
          <ol className="mt-3 flex flex-wrap items-center gap-1.5">
            {REQUEST_STATUS_ORDER.map((status, index) => (
              <li key={status} className="flex items-center gap-1.5">
                <span className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[12px] text-ink-soft">
                  {REQUEST_STATUS_LABEL[status]}
                </span>
                {index < REQUEST_STATUS_ORDER.length - 1 ? (
                  <span aria-hidden="true" className="text-ink-muted">
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[12px] text-ink-muted">
            You can move a request through these states yourself in the admin demo, so the queue is inspectable.
          </p>
        </div>

        <section aria-labelledby="request-heading" className="lg:sticky lg:top-36 lg:self-start">
          <div className="rounded-xl border border-line bg-surface p-5 shadow-e2">
            <div className="flex items-center gap-2">
              <LifeBuoy className="size-4 text-ink-muted" aria-hidden="true" />
              <h2 id="request-heading" className="text-base font-semibold text-ink">
                Request assistance
              </h2>
            </div>
            <DemoTag className="mt-2" label="Simulated submission" />

            {confirmation ? (
              <div className="mt-4 space-y-3" role="status">
                <p className="flex items-center gap-2 text-sm font-medium text-success">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Request recorded
                </p>
                <p className="text-[13px] text-ink-muted">
                  “{confirmation.title}” is stored in this browser with status submitted. Nothing was transmitted.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/requests" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
                    View my requests
                  </Link>
                  <Button variant="ghost" onClick={() => setConfirmation(null)}>
                    Send another
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <SelectField label="Category" value={category} onChange={(event) => setCategory(event.target.value as CategorySlug)}>
                  {CATEGORIES.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </SelectField>
                <TextAreaField
                  label="What do you need?"
                  hint="General terms only. Do not include an address, ID number or contact details."
                  value={description}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    setError(null);
                  }}
                  error={error}
                  placeholder="A tailor near the Mill Quarter who can alter a jacket."
                />
                <p className="text-[12px] text-ink-muted">Request will be filed for demo city: {cityId}.</p>
                <Button onClick={submit} className="w-full">
                  Submit sample request
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
