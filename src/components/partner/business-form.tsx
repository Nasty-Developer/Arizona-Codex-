"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { clientApi } from "@/lib/api/browser";
import { CITIES } from "@/lib/fixtures/cities";
import type { ApiCategory } from "@/lib/data/catalog";
import { cn } from "@/lib/cn";

const FIELD = "mt-1 h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-accent";
const AREA = "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent";
const HINT = "mt-1 block text-[12px] leading-relaxed text-ink-muted";
const STEPS = ["Business identity", "Location and contact", "Showcase", "Preview and submit"] as const;

type Values = Record<string, string>;

/**
 * Four-step registration. Every field here is one the live `business.create`
 * action accepts and stores; nothing is collected and dropped. Fields that need
 * new storage (WhatsApp number, social links, consent flag, price list) are
 * documented in docs/MERCHANT-ONBOARDING-REQUIREMENTS.md instead of being
 * displayed as if they were saved.
 */
export function BusinessForm({ categories, defaultCity }: { categories: ApiCategory[]; defaultCity: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>({ city_id: defaultCity });
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<{ name: string; slug: string } | null>(null);

  const bind = (key: string) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setValues(current => ({ ...current, [key]: event.target.value }));

  const categoryName = categories.find(category => category.slug === values.category_slug)?.name ?? values.category_slug;
  const cityName = CITIES.find(city => city.id === values.city_id)?.name ?? values.city_id;
  const photos = (values.photo_urls ?? "").split("\n").map(value => value.trim()).filter(Boolean).slice(0, 8);

  function stepError(index: number): string | null {
    if (index === 0) {
      if ((values.name ?? "").trim().length < 2) return "Add your business name.";
      if (!values.category_slug) return "Choose the category that fits best.";
      if ((values.description ?? "").trim().length < 30) return "Write at least 30 characters about what you do.";
    }
    if (index === 1) {
      if (!values.city_id) return "Choose your city.";
      if ((values.address ?? "").trim().length < 5) return "Add a street address or service base.";
    }
    if (index === 3 && !consent) return "Confirm you own or are authorised to list this business.";
    return null;
  }

  function advance() {
    const problem = stepError(step);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setStep(current => Math.min(current + 1, STEPS.length - 1));
  }

  if (created) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-e1">
        <CheckCircle2 className="size-6 text-success" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-ink">{created.name} is with our team</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Listings go live once an administrator reviews them. You can add products and services while you wait, and you
          will be notified the moment it is reviewed.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/partner/dashboard" className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink">
            Open the business dashboard
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreated(null);
              setValues({ city_id: defaultCity });
              setConsent(false);
              setStep(0);
            }}
            className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium text-ink-soft"
          >
            Register another business
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-e1 sm:p-6">
      <ol className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Registration progress">
        {STEPS.map((label, index) => (
          <li key={label} className="flex items-center gap-2 text-[12px] font-medium">
            <span
              className={cn(
                "grid size-6 place-items-center rounded-full border text-[11px] font-bold",
                index === step ? "border-accent bg-accent text-accent-ink" : index < step ? "border-success/40 bg-success/10 text-success" : "border-line text-ink-muted",
              )}
              aria-current={index === step ? "step" : undefined}
            >
              {index < step ? "✓" : index + 1}
            </span>
            <span className={index === step ? "text-ink" : "text-ink-muted"}>{label}</span>
          </li>
        ))}
      </ol>

      <form
        className="mt-5"
        onSubmit={async event => {
          event.preventDefault();
          if (step < STEPS.length - 1) {
            advance();
            return;
          }
          if (stepError(3)) {
            setError(stepError(3));
            return;
          }
          setBusy(true);
          setError(null);
          setFields({});
          const payload: Record<string, unknown> = {
            name: values.name ?? "",
            category_slug: values.category_slug ?? "",
            description: values.description ?? "",
            city_id: values.city_id ?? "",
            address: values.address ?? "",
            area: values.area ?? "",
            phone: values.phone ?? "",
            email: values.email ?? "",
            website: values.website ?? "",
            logo_url: values.logo_url ?? "",
            photo_urls: photos,
            service_areas: (values.service_areas ?? "").split(",").map(value => value.trim()).filter(Boolean),
            hours: values.hours ? [{ day: "Mon-Sat", label: values.hours }] : [],
          };
          const result = await clientApi<{ business: { name: string; slug: string } }>("business.create", payload);
          setBusy(false);
          if (!result.ok) {
            if (result.code === "unauthenticated") {
              router.push("/login?next=/partner/register");
              return;
            }
            setFields(result.fields ?? {});
            setError(result.message);
            return;
          }
          setCreated(result.data.business);
          router.refresh();
        }}
      >
        {step === 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-ink-soft">
              Business name
              <input name="name" required minLength={2} maxLength={120} className={FIELD} value={values.name ?? ""} onChange={bind("name")} placeholder="Copperline Home" />
              {fields.name ? <span className="mt-1 block text-sm text-danger">{fields.name}</span> : null}
            </label>
            <label className="text-sm font-medium text-ink-soft">
              Category
              <select name="category_slug" required className={FIELD} value={values.category_slug ?? ""} onChange={bind("category_slug")}>
                <option value="" disabled>
                  Choose a category
                </option>
                {categories.map(category => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
              {fields.category_slug ? <span className="mt-1 block text-sm text-danger">{fields.category_slug}</span> : null}
            </label>
            <label className="text-sm font-medium text-ink-soft sm:col-span-2">
              What you do
              <textarea
                name="description"
                required
                minLength={30}
                maxLength={2000}
                rows={4}
                className={AREA}
                value={values.description ?? ""}
                onChange={bind("description")}
                placeholder="Two or three sentences a customer would recognise. At least 30 characters."
              />
              <span className={HINT}>{(values.description ?? "").trim().length}/30 characters minimum.</span>
              {fields.description ? <span className="mt-1 block text-sm text-danger">{fields.description}</span> : null}
            </label>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-ink-soft">
              City
              <select name="city_id" required className={FIELD} value={values.city_id ?? ""} onChange={bind("city_id")}>
                {CITIES.map(city => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-ink-soft">
              Locality or service area
              <input name="area" maxLength={80} className={FIELD} value={values.area ?? ""} onChange={bind("area")} placeholder="Harbour Line" />
            </label>
            <label className="text-sm font-medium text-ink-soft sm:col-span-2">
              Address
              <input name="address" required minLength={5} maxLength={300} className={FIELD} value={values.address ?? ""} onChange={bind("address")} placeholder="14 Harbour Line, Mumbai" />
              {fields.address ? <span className="mt-1 block text-sm text-danger">{fields.address}</span> : null}
            </label>
            <label className="text-sm font-medium text-ink-soft">
              Public business phone
              <input name="phone" maxLength={30} className={FIELD} value={values.phone ?? ""} onChange={bind("phone")} placeholder="+91 90000 10001" />
              <span className={HINT}>Shown on your public profile. Leave blank to keep it private.</span>
            </label>
            <label className="text-sm font-medium text-ink-soft">
              Business email
              <input name="email" type="email" maxLength={254} className={FIELD} value={values.email ?? ""} onChange={bind("email")} placeholder="hello@yourbusiness.com" />
            </label>
            <label className="text-sm font-medium text-ink-soft sm:col-span-2">
              Website
              <input name="website" maxLength={200} className={FIELD} value={values.website ?? ""} onChange={bind("website")} placeholder="https://yourbusiness.com" />
            </label>
            <label className="text-sm font-medium text-ink-soft sm:col-span-2">
              Other areas you serve (comma separated)
              <input name="service_areas" className={FIELD} value={values.service_areas ?? ""} onChange={bind("service_areas")} placeholder="Harbour Line, Mill Quarter" />
            </label>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-4">
            <label className="text-sm font-medium text-ink-soft">
              Opening hours
              <input name="hours" className={FIELD} value={values.hours ?? ""} onChange={bind("hours")} placeholder="8:00 am - 8:00 pm, closed Sunday" />
            </label>
            <label className="text-sm font-medium text-ink-soft">
              Logo link
              <input name="logo_url" maxLength={500} className={FIELD} value={values.logo_url ?? ""} onChange={bind("logo_url")} placeholder="https://yourbusiness.com/logo.png" />
              <span className={HINT}>Direct uploads are not live yet, so paste a link to an image that is already online.</span>
            </label>
            <label className="text-sm font-medium text-ink-soft">
              Photo links, one per line
              <textarea name="photo_urls" rows={4} className={AREA} value={values.photo_urls ?? ""} onChange={bind("photo_urls")} placeholder={"https://…/shop-front.jpg\nhttps://…/counter.jpg"} />
              <span className={HINT}>{photos.length} of 8 photos added. Paste links only for images you own or are authorised to use.</span>
            </label>
            <p className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-[12.5px] leading-relaxed text-ink-muted">
              Products, services and prices are added from your dashboard after the listing is approved, so the public
              profile never shows a price you did not set.
            </p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-4">
            <div className="rounded-xl border border-line bg-surface-2 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Public profile preview</p>
              <p className="mt-2 text-[1.15rem] font-bold text-ink">{values.name || "Your business name"}</p>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                {categoryName || "Category"} · {values.area ? `${values.area}, ` : ""}{cityName || "City"}
              </p>
              <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-ink-soft">{values.description || "Your description appears here."}</p>
              <dl className="mt-3 grid gap-1.5 text-[12.5px] text-ink-muted sm:grid-cols-2">
                <div><dt className="inline font-medium text-ink-soft">Address: </dt><dd className="inline">{values.address || "not added"}</dd></div>
                <div><dt className="inline font-medium text-ink-soft">Phone: </dt><dd className="inline">{values.phone || "hidden"}</dd></div>
                <div><dt className="inline font-medium text-ink-soft">Email: </dt><dd className="inline">{values.email || "not added"}</dd></div>
                <div><dt className="inline font-medium text-ink-soft">Website: </dt><dd className="inline">{values.website || "not added"}</dd></div>
                <div><dt className="inline font-medium text-ink-soft">Hours: </dt><dd className="inline">{values.hours || "not added"}</dd></div>
                <div><dt className="inline font-medium text-ink-soft">Photos: </dt><dd className="inline">{photos.length ? `${photos.length} linked` : "none"}</dd></div>
              </dl>
              <button type="button" onClick={() => setStep(0)} className="mt-3 text-[12.5px] font-semibold text-accent hover:underline">
                Edit details
              </button>
            </div>

            <label className="flex items-start gap-2.5 rounded-xl border border-line p-3 text-[12.5px] leading-relaxed text-ink-soft">
              <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} className="mt-0.5 size-4 accent-[var(--accent)]" />
              <span>
                I own this business or am authorised to list it, the details are accurate, and Arizona may publish them
                on a public profile after review.
              </span>
            </label>
            <p className="flex items-start gap-2 text-[12px] leading-relaxed text-ink-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              Nothing is published automatically. An administrator reviews every listing before it appears in search.
            </p>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {step > 0 ? (
            <button type="button" onClick={() => { setError(null); setStep(current => current - 1); }} className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-medium text-ink-soft">
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </button>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink disabled:opacity-60"
          >
            {step < STEPS.length - 1 ? "Continue" : busy ? "Submitting…" : "Submit for review"}
            {step < STEPS.length - 1 ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
          </button>
          <p className="text-sm text-ink-muted">Free during the introductory campaign. No card needed.</p>
        </div>
      </form>
    </div>
  );
}
