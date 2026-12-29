"use client";

import { useState } from "react";
import { ArrowRight, CarFront, Info } from "lucide-react";
import { cityById } from "@/lib/fixtures/cities";
import { MOBILITY_OPTIONS } from "@/lib/fixtures/mobility";
import { formatInr } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import { DemoTag } from "@/components/ui/badge";
import { SelectField } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { LocationPicker } from "@/components/layout/location-picker";

export function MobilityView() {
  const { cityId } = useDemo();
  const city = cityById(cityId);
  const [origin, setOrigin] = useState(city.areas[0] ?? "");
  const [destination, setDestination] = useState(city.areas[1] ?? "");
  const [submitted, setSubmitted] = useState(false);
  const sameArea = origin === destination;

  return (
    <div className="container-page py-10">
      <div className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[clamp(1.6rem,3.4vw,2.2rem)] font-semibold text-ink">Mobility preview</h1>
          <DemoTag label="Conceptual only" />
        </div>
        <p className="mt-2 text-sm text-ink-muted">
          Ride and transport discovery with manual sample areas. There is no live dispatch, fare quote, driver
          matching or location tracking in this phase.
        </p>
      </div>

      <div className="mt-6 grid gap-4 rounded-xl border border-line bg-surface p-5 shadow-e1 md:grid-cols-[1fr_auto_1fr_auto] md:items-end">
        <SelectField label="Sample origin" value={origin} onChange={(event) => setOrigin(event.target.value)}>
          {city.areas.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </SelectField>
        <div className="hidden pb-3 md:block">
          <ArrowRight className="size-4 text-ink-muted" aria-hidden="true" />
        </div>
        <SelectField label="Sample destination" value={destination} onChange={(event) => setDestination(event.target.value)}>
          {city.areas.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </SelectField>
        <div className="pb-0.5">
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="h-11 w-full rounded-full bg-accent px-5 text-[13px] font-medium text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Preview options
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
        <LocationPicker />
        <span>Showing sample areas for {city.name}. Switch city to see a different set.</span>
      </div>

      {sameArea ? (
        <p className="mt-4 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-[13px] text-warning">
          Origin and destination are the same sample area, so no option is meaningful.
        </p>
      ) : null}

      {submitted && !sameArea ? (
        <section aria-labelledby="options-heading" className="mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="options-heading" className="text-lg font-semibold text-ink">
              Indicative options
            </h2>
            <DemoTag label="Not a quote" />
          </div>
          <p className="mt-1 text-[12px] text-ink-muted">
            {origin} → {destination}. Distances and durations are not modelled; the numbers below are illustrative
            starting points from the fixture.
          </p>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {MOBILITY_OPTIONS.map((option) => (
              <li key={option.id} className="rounded-xl border border-line bg-surface p-4 shadow-e1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-semibold text-ink">{option.name}</p>
                    <p className="mt-0.5 text-[13px] text-ink-muted">{option.summary}</p>
                  </div>
                  <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] text-ink-muted">{option.seats}</span>
                </div>
                <p className="mt-3 text-sm font-semibold text-ink">
                  From {formatInr(option.indicativeFromInr)} <span className="text-[11px] font-normal text-ink-muted">indicative</span>
                </p>
                <ul className="mt-2 space-y-0.5">
                  {option.notes.map((note) => (
                    <li key={note} className="text-[12px] text-ink-muted">
                      {note}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={CarFront}
            title="Pick two sample areas to preview options"
            body="Mobility in Phase 1 is a discovery surface only. It exists so the information architecture is settled before any dispatch integration is considered."
          />
        </div>
      )}

      <p className="mt-6 flex items-start gap-2 rounded-md border border-dashed border-line-strong bg-surface-2/60 p-3 text-[12px] text-ink-muted">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        No ride is requested, no driver is assigned and no fare is charged. A real mobility integration would need
        separate licensing, safety and payment review.
      </p>
    </div>
  );
}
