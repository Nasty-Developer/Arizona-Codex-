"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { clientApi } from "@/lib/api/browser";
import { CITIES } from "@/lib/fixtures/cities";
import type { ApiCategory } from "@/lib/data/catalog";

const FIELDS = "mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-[13.5px] text-ink outline-none focus:border-accent";

export function BusinessForm({ categories, defaultCity }: { categories: ApiCategory[]; defaultCity: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<{ name: string; slug: string } | null>(null);

  if (created) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-e1">
        <CheckCircle2 className="size-6 text-success" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-ink">{created.name} is with our team</h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
          Listings go live once an administrator approves them. You can add products and services while you wait, and
          you will be notified the moment it is reviewed.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/partner/dashboard" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
            Open the business dashboard
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreated(null);
              setFields({});
            }}
            className="inline-flex h-10 items-center rounded-full border border-line px-4 text-[13px] font-medium text-ink-soft"
          >
            Register another business
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="rounded-2xl border border-line bg-surface p-5 shadow-e1 sm:p-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        setFields({});
        const form = new FormData(event.currentTarget);
        const payload = Object.fromEntries(form.entries()) as Record<string, string>;
        payload.service_areas = JSON.stringify(
          String(payload.service_areas ?? "")
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
        );
        payload.hours = JSON.stringify(
          payload.hours ? [{ day: "Mon-Sat", label: String(payload.hours) }] : [],
        );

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
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-[12.5px] font-medium text-ink-soft">
          Business name
          <input name="name" required minLength={2} maxLength={120} className={FIELDS} placeholder="Copperline Home" />
          {fields.name ? <span className="mt-1 block text-[11.5px] text-danger">{fields.name}</span> : null}
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft">
          Category
          <select name="category_slug" required className={FIELDS} defaultValue="">
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          {fields.category_slug ? <span className="mt-1 block text-[11.5px] text-danger">{fields.category_slug}</span> : null}
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft sm:col-span-2">
          What you do
          <textarea
            name="description"
            required
            minLength={30}
            maxLength={2000}
            rows={4}
            className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] text-ink outline-none focus:border-accent"
            placeholder="Two or three sentences a customer would recognise. At least 30 characters."
          />
          {fields.description ? <span className="mt-1 block text-[11.5px] text-danger">{fields.description}</span> : null}
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft">
          City
          <select name="city_id" required defaultValue={defaultCity} className={FIELDS}>
            {CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft">
          Area
          <input name="area" maxLength={80} className={FIELDS} placeholder="Harbour Line" />
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft sm:col-span-2">
          Address
          <input name="address" required minLength={5} maxLength={300} className={FIELDS} placeholder="14 Harbour Line, Mumbai" />
          {fields.address ? <span className="mt-1 block text-[11.5px] text-danger">{fields.address}</span> : null}
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft">
          Phone
          <input name="phone" maxLength={30} className={FIELDS} placeholder="+91 90000 10001" />
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft">
          Contact email
          <input name="email" type="email" maxLength={254} className={FIELDS} placeholder="hello@yourbusiness.com" />
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft sm:col-span-2">
          Service areas (comma separated)
          <input name="service_areas" className={FIELDS} placeholder="Harbour Line, Mill Quarter" />
        </label>
        <label className="text-[12.5px] font-medium text-ink-soft sm:col-span-2">
          Opening hours
          <input name="hours" className={FIELDS} placeholder="8:00 am - 8:00 pm" />
        </label>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-[12.5px] text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-[13.5px] font-semibold text-accent-ink disabled:opacity-60"
        >
          {busy ? "Sending for review…" : "Submit for review"}
        </button>
        <p className="text-[12px] text-ink-muted">Approval is manual. Nothing goes live automatically.</p>
      </div>
    </form>
  );
}
