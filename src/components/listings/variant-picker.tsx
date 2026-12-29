"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { formatInr } from "@/lib/format";
import type { ProductVariant } from "@/lib/types";

export function VariantPicker({ variants, basePrice }: { variants: ProductVariant[]; basePrice: number | null }) {
  const [selected, setSelected] = useState<string>(variants.find((v) => v.availability !== "unavailable")?.id ?? variants[0]?.id ?? "");
  const active = variants.find((v) => v.id === selected) ?? null;

  return (
    <fieldset className="space-y-2">
      <legend className="text-[13px] font-medium text-ink-soft">Variant</legend>
      <div className="flex flex-wrap gap-1.5">
        {variants.map((variant) => {
          const disabled = variant.availability === "unavailable";
          return (
            <button
              key={variant.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected === variant.id}
              onClick={() => setSelected(variant.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
                selected === variant.id ? "border-accent bg-accent-soft text-ink" : "border-line text-ink-soft hover:text-ink",
                disabled && "cursor-not-allowed opacity-40",
              )}
            >
              {variant.label}
              {variant.priceDeltaInr > 0 ? <span className="ml-1 text-ink-muted">+{formatInr(variant.priceDeltaInr)}</span> : null}
            </button>
          );
        })}
      </div>
      {active && active.availability === "limited" ? (
        <p className="text-[12px] text-warning">Limited availability in the demo data.</p>
      ) : null}
      {basePrice !== null && active && active.priceDeltaInr > 0 ? (
        <p className="text-[12px] text-ink-muted">
          Selected price: {formatInr(basePrice + active.priceDeltaInr)} (sample)
        </p>
      ) : null}
    </fieldset>
  );
}
