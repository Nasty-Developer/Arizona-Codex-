"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Info } from "lucide-react";
import { useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/fixtures/categories";
import { CITIES, cityById } from "@/lib/fixtures/cities";
import { useDemo } from "@/lib/store/demo-store";
import type { CategorySlug, Listing, PartnerApplication, PriceUnit } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CheckboxField, SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { DemoTag } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

const BUSINESS_TYPES: Array<{ value: PartnerApplication["businessType"]; label: string; hint: string }> = [
  { value: "sole-trader", label: "Sole trader", hint: "One person, local services." },
  { value: "studio", label: "Studio", hint: "Creative or design practice." },
  { value: "shop", label: "Shop", hint: "Retail or products." },
  { value: "kitchen", label: "Kitchen", hint: "Food and beverage." },
  { value: "agency", label: "Agency", hint: "Small team, multiple clients." },
];

const UNITS: Array<{ value: PriceUnit; label: string }> = [
  { value: "visit", label: "per visit" },
  { value: "hour", label: "per hour" },
  { value: "item", label: "per item" },
  { value: "project", label: "per project" },
  { value: "person", label: "per person" },
  { value: "plate", label: "per plate" },
];

const STEPS = ["Business type", "Identity", "Location", "First listing", "Documents", "Review"] as const;

export function RegistrationWizard() {
  const { cityId, createListing, saveApplication, submitApplication } = useDemo();
  const { announce } = useToast();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [businessType, setBusinessType] = useState<PartnerApplication["businessType"]>("sole-trader");
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState<CategorySlug>("home-services");
  const [city, setCity] = useState(cityId);
  const [area, setArea] = useState(cityById(cityId).areas[0] ?? "");
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState<PriceUnit>("visit");
  const [description, setDescription] = useState("");
  const [docAck, setDocAck] = useState(false);
  const [termsAck, setTermsAck] = useState(false);

  const selectedCity = useMemo(() => cityById(city), [city]);

  function validate(current: number): boolean {
    const next: Record<string, string> = {};
    if (current === 1) {
      if (businessName.trim().length < 3) next.businessName = "Enter at least three characters.";
    }
    if (current === 2) {
      if (!area) next.area = "Choose a sample service area.";
    }
    if (current === 3) {
      if (title.trim().length < 3) next.title = "Give the listing a name.";
      if (tagline.trim().length < 8) next.tagline = "Describe the listing in a short line.";
      if (description.trim().length < 20) next.description = "Add a longer description (20 characters or more).";
      const numeric = Number(price);
      if (!price || Number.isNaN(numeric) || numeric <= 0) next.price = "Enter an indicative price above zero.";
    }
    if (current === 5) {
      if (!termsAck) next.terms = "Confirm you understand this is a simulated registration.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function next() {
    if (!validate(step)) return;
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  }

  function back() {
    setErrors({});
    setStep((prev) => Math.max(prev - 1, 0));
  }

  function submit() {
    if (!validate(5)) return;
    const appId = `app_${Date.now().toString(36)}`;
    const application: PartnerApplication = {
      id: appId,
      businessName: businessName.trim(),
      categorySlug: category,
      cityId: city,
      area,
      businessType,
      stage: STEPS.length,
      status: "pending",
      submittedAt: new Date().toISOString(),
      reviewNote: null,
    };
    saveApplication(application);
    submitApplication(appId);

    const slug = `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString(36).slice(-4)}`;
    const listing: Listing = {
      id: `lst_local_${Date.now().toString(36)}`,
      slug,
      kind: category === "food" ? "restaurant" : category === "creative" ? "freelancer" : "service",
      title: title.trim(),
      tagline: tagline.trim(),
      categorySlug: category,
      cityId: city,
      area,
      priceInr: Number(price),
      priceMaxInr: null,
      priceUnit: unit,
      rating: null,
      availability: "available",
      tags: [category],
      description: description.trim(),
      highlights: ["Created in the partner demo workspace"],
      schematic: {
        tint: CATEGORIES.find((item) => item.slug === category)?.tint ?? ["#1B3358", "#2E5480"],
        glyph: title.trim().slice(0, 3).toUpperCase(),
      },
      status: "pending",
      featured: false,
      businessSlug: null,
      createdAt: new Date().toISOString(),
    };
    createListing(listing, {
      entityType: "listing",
      entityId: slug,
      entityLabel: listing.title,
      action: "submit",
      reason: null,
      actor: "partner",
    });
    setDone(true);
    announce("Demo application submitted and listing sent for review.");
  }

  if (done) {
    return (
      <div className="container-page py-14">
        <div className="mx-auto max-w-lg rounded-xl border border-line bg-surface p-6 shadow-e2" role="status">
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-success/15 text-success">
            <Check className="size-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-xl font-semibold text-ink">Submitted for demo review</h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {businessName} and its first listing are stored locally with status <strong>pending</strong>. Nothing was
            sent to a real reviewer. Approve it in the admin demo to see it appear in discovery.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/partner/dashboard" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink">
              Open partner dashboard
            </Link>
            <Link href="/admin/listings" className="inline-flex h-10 items-center rounded-full border border-line px-4 text-[13px] font-medium text-ink-soft">
              Moderate in admin demo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold text-ink">Partner registration preview</h1>
          <DemoTag label="Simulated" />
        </div>
        <p className="mt-1 text-sm text-ink-muted">
          Six short steps. No licence, identity number, bank detail or private contact information is collected.
        </p>
      </div>

      <ol className="mt-6 flex flex-wrap gap-1.5" aria-label="Registration progress">
        {STEPS.map((label, index) => (
          <li key={label} className="flex items-center gap-1.5">
            <span
              aria-current={index === step ? "step" : undefined}
              className={`rounded-full border px-2.5 py-1 text-[12px] ${
                index === step
                  ? "border-accent bg-accent-soft font-medium text-ink"
                  : index < step
                    ? "border-line bg-surface-2 text-ink-soft"
                    : "border-line text-ink-muted"
              }`}
            >
              {index + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-6 max-w-2xl rounded-xl border border-line bg-surface p-5 shadow-e1">
        {step === 0 ? (
          <fieldset className="space-y-3">
            <legend className="text-base font-semibold text-ink">What kind of business is this?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {BUSINESS_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  aria-pressed={businessType === type.value}
                  onClick={() => setBusinessType(type.value)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    businessType === type.value ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong"
                  }`}
                >
                  <span className="block text-sm font-medium text-ink">{type.label}</span>
                  <span className="block text-[12px] text-ink-muted">{type.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <TextField
              label="Sample business name"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              error={errors.businessName}
              hint="Any name works. This is demo data, not a registration."
              placeholder="Copperline Home Care"
            />
            <SelectField label="Primary category" value={category} onChange={(event) => setCategory(event.target.value as CategorySlug)}>
              {CATEGORIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </SelectField>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <SelectField
              label="Sample city"
              value={city}
              onChange={(event) => {
                setCity(event.target.value);
                setArea(cityById(event.target.value).areas[0] ?? "");
              }}
            >
              {CITIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.region}
                </option>
              ))}
            </SelectField>
            <SelectField label="Service area" value={area} onChange={(event) => setArea(event.target.value)} error={errors.area}>
              {selectedCity.areas.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </SelectField>
            <p className="text-[12px] text-ink-muted">
              Area labels are invented demo strings. No street address is requested anywhere in this flow.
            </p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <TextField label="Listing name" value={title} onChange={(event) => setTitle(event.target.value)} error={errors.title} placeholder="Deep clean, two-bedroom" />
            <TextField label="Short line" value={tagline} onChange={(event) => setTagline(event.target.value)} error={errors.tagline} placeholder="Room-by-room cleaning with a written checklist." />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Indicative price (INR)" type="number" min={1} value={price} onChange={(event) => setPrice(event.target.value)} error={errors.price} placeholder="2499" />
              <SelectField label="Price unit" value={unit} onChange={(event) => setUnit(event.target.value as PriceUnit)}>
                {UNITS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </SelectField>
            </div>
            <TextAreaField label="Description" value={description} onChange={(event) => setDescription(event.target.value)} error={errors.description} hint="General terms only. No personal or customer data." />
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-ink">Optional document step</h2>
            <p className="text-sm text-ink-muted">
              Regulated categories may require a licence in a real product. This prototype does not accept documents:
              there is no upload, no storage and no review of any file.
            </p>
            <CheckboxField
              label="I understand no document is collected here"
              description="Selecting this only records a simulated state. It does not improve or guarantee approval."
              checked={docAck}
              onChange={setDocAck}
            />
            <p className="flex items-start gap-2 rounded-md border border-dashed border-line-strong bg-surface-2/60 p-3 text-[12px] text-ink-muted">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Do not paste licence numbers, ID numbers, bank details or private phone numbers anywhere in this form.
            </p>
          </div>
        ) : null}

        {step === 5 ? (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-ink">Review</h2>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              {[
                ["Business type", BUSINESS_TYPES.find((type) => type.value === businessType)?.label ?? ""],
                ["Name", businessName],
                ["Category", CATEGORIES.find((item) => item.slug === category)?.name ?? ""],
                ["Location", `${area}, ${selectedCity.name}`],
                ["Listing", title],
                ["Indicative price", price ? `₹${price} ${UNITS.find((u) => u.value === unit)?.label ?? ""}` : ""],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md border border-line bg-surface-2 p-2.5">
                  <dt className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{label}</dt>
                  <dd className="mt-0.5 text-[13px] text-ink">{value || "Not provided"}</dd>
                </div>
              ))}
            </dl>
            <CheckboxField
              label="I understand this is a simulated registration"
              description="No reviewer receives it. Approving it yourself in the admin demo is the only way it appears in discovery."
              checked={termsAck}
              onChange={setTermsAck}
            />
            {errors.terms ? <p className="text-xs font-medium text-danger">{errors.terms}</p> : null}
            <p className="text-[12px] text-ink-muted">
              A free listing is the intended starting point. A 2% commission on eligible completed transactions is a
              proposed future model, not a fee charged here.
            </p>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
          <Button variant="ghost" onClick={back} disabled={step === 0}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={next}>
              Continue
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button onClick={submit}>Submit demo application</Button>
          )}
        </div>
      </div>
    </div>
  );
}
