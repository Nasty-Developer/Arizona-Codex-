"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { answer, EXAMPLE_PROMPTS } from "@/lib/assistant";
import { categoryName } from "@/lib/fixtures/categories";
import { useDemo } from "@/lib/store/demo-store";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DemoTag } from "@/components/ui/badge";
import { TextAreaField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { listingHref } from "@/components/listings/listing-card";

export function AssistantPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { allListings, cityId, createRequest } = useDemo();
  const { announce } = useToast();
  const [prompt, setPrompt] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const result = prompt.trim().length > 1 ? answer(prompt, allListings, cityId) : null;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Arizona Assistant preview"
      description="Deterministic demo matching, not a language model. No AI service is called and nothing you type leaves this browser tab."
      size="lg"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLE_PROMPTS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setPrompt(example)}
              className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12px] text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
            >
              {example}
            </button>
          ))}
        </div>

        <TextAreaField
          label="What do you need?"
          hint="Describe the task in a sentence. Avoid personal details; this prototype never needs them."
          value={prompt}
          onChange={(event) => {
            setPrompt(event.target.value);
            setSubmitted(null);
          }}
          placeholder="Find AC repair in my area"
        />

        {result ? (
          <div className="rounded-lg border border-line bg-surface-2/60 p-4">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <DemoTag label="Assistant preview" />
              {result.categorySlug ? <span className="text-[12px] text-ink-muted">Category: {categoryName(result.categorySlug)}</span> : null}
            </div>
            <p className="text-sm text-ink-soft">{result.intro}</p>

            {result.results.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {result.results.map((listing) => (
                  <li key={listing.id}>
                    <Link
                      href={listingHref(listing)}
                      onClick={() => onOpenChange(false)}
                      className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-3 py-2.5 text-sm transition-colors hover:border-line-strong"
                    >
                      <span className="font-medium text-ink">{listing.title}</span>
                      <span className="text-[12px] text-ink-muted">{listing.area}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink-muted">No demo listing matched. Send a sample request instead.</p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={result.categorySlug ? `/search?q=${encodeURIComponent(prompt)}&category=${result.categorySlug}` : `/search?q=${encodeURIComponent(prompt)}`}
                className="inline-flex h-9 items-center rounded-full border border-line px-3 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
                onClick={() => onOpenChange(false)}
              >
                Open in normal search
              </Link>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  createRequest({
                    kind: "general",
                    listingSlug: null,
                    listingTitle: prompt.trim().slice(0, 80) || "Assistant request",
                    categorySlug: result.fallbackCategory,
                  });
                  setSubmitted("Sent to the local admin demo queue.");
                  announce("Sample request created. It appears in the admin demo queue.");
                }}
              >
                Send as sample request
              </Button>
            </div>
            {submitted ? <p className="mt-2 text-[12px] font-medium text-success">{submitted}</p> : null}
          </div>
        ) : (
          <p className="flex items-center gap-2 text-[12px] text-ink-muted">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Type a prompt or pick an example to see deterministic matching.
          </p>
        )}
      </div>
    </Dialog>
  );
}
