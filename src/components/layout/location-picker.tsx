"use client";

import { ChevronDown, MapPin } from "lucide-react";
import { useState } from "react";
import { CITIES, cityById } from "@/lib/fixtures/cities";
import { useDemo } from "@/lib/store/demo-store";
import { useToast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function LocationPicker() {
  const { cityId, setCity } = useDemo();
  const { announce } = useToast();
  const [open, setOpen] = useState(false);
  const city = cityById(cityId);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 max-w-full items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-sm font-medium text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
        aria-label={`Change city. Current city ${city.name}`}
      >
        <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
        <span className="max-w-[5rem] truncate sm:max-w-24">{city.name}</span><ChevronDown className="size-4 shrink-0" aria-hidden="true" />
      </button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Choose your search city"
        description="Choose a city to narrow new searches. Arizona does not access your device location."
      >
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {CITIES.map((option) => {
            const active = option.id === cityId;
            return (
              <li key={option.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCity(option.id);
                    setOpen(false);
                    announce(`Search city set to ${option.name}`);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-left text-sm transition-colors ${
                    active ? "border-accent bg-accent-soft text-ink" : "border-line text-ink-soft hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <span>
                    <span className="block font-medium">{option.name}</span>
                    <span className="block text-xs text-ink-muted">{option.region}</span>
                  </span>
                  {active ? <span className="text-[11px] font-semibold text-accent">Selected</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Example areas in {city.name}: {city.areas.join(", ")}.
        </p>
        <div className="mt-5 flex justify-end">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Close
          </Button>
        </div>
      </Dialog>
    </>
  );
}
