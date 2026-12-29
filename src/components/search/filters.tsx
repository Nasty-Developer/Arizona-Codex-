"use client";

import { RotateCcw } from "lucide-react";
import { CATEGORIES } from "@/lib/fixtures/categories";
import { CITIES } from "@/lib/fixtures/cities";
import type { Availability, ListingKind, SearchFilters, SortKey } from "@/lib/types";
import { SelectField, TextField } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

const KINDS: Array<{ value: ListingKind; label: string }> = [
  { value: "product", label: "Product" },
  { value: "business", label: "Business" },
  { value: "service", label: "Service" },
  { value: "restaurant", label: "Restaurant" },
  { value: "freelancer", label: "Freelancer" },
];

const AVAILABILITY: Array<{ value: Availability; label: string }> = [
  { value: "available", label: "Available (sample)" },
  { value: "limited", label: "Limited (sample)" },
  { value: "unavailable", label: "Unavailable (sample)" },
];

export const SORTS: Array<{ value: SortKey; label: string }> = [
  { value: "relevance", label: "Relevance" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Sample rating" },
  { value: "newest", label: "Newest in demo data" },
];

export function FilterPanel({
  filters,
  onChange,
  onReset,
}: {
  filters: SearchFilters;
  onChange: (patch: Partial<SearchFilters>) => void;
  onReset: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Filters</h2>
        <Button variant="ghost" size="sm" onClick={onReset} className="text-ink-muted">
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </Button>
      </div>

      <SelectField
        label="Category"
        value={filters.categorySlug ?? ""}
        onChange={(event) => onChange({ categorySlug: (event.target.value || null) as SearchFilters["categorySlug"] })}
      >
        <option value="">All categories</option>
        {CATEGORIES.map((category) => (
          <option key={category.slug} value={category.slug}>
            {category.name}
          </option>
        ))}
      </SelectField>

      <SelectField label="City" value={filters.cityId ?? ""} onChange={(event) => onChange({ cityId: event.target.value || null })}>
        <option value="">All sample cities</option>
        {CITIES.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </SelectField>

      <SelectField
        label="Listing type"
        value={filters.kind ?? ""}
        onChange={(event) => onChange({ kind: (event.target.value || null) as SearchFilters["kind"] })}
      >
        <option value="">Any type</option>
        {KINDS.map((kind) => (
          <option key={kind.value} value={kind.value}>
            {kind.label}
          </option>
        ))}
      </SelectField>

      <fieldset className="space-y-2">
        <legend className="text-[13px] font-medium text-ink-soft">Price range (INR)</legend>
        <div className="flex items-center gap-2">
          <TextField
            label="Min"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="0"
            value={filters.priceMin ?? ""}
            onChange={(event) => onChange({ priceMin: event.target.value === "" ? null : Number(event.target.value) })}
          />
          <TextField
            label="Max"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Any"
            value={filters.priceMax ?? ""}
            onChange={(event) => onChange({ priceMax: event.target.value === "" ? null : Number(event.target.value) })}
          />
        </div>
      </fieldset>

      <SelectField
        label="Sample rating"
        hint="Ratings are synthetic demo values."
        value={filters.ratingMin === null ? "" : String(filters.ratingMin)}
        onChange={(event) => onChange({ ratingMin: event.target.value === "" ? null : Number(event.target.value) })}
      >
        <option value="">Any rating</option>
        <option value="4.5">4.5 and above</option>
        <option value="4">4.0 and above</option>
        <option value="3.5">3.5 and above</option>
      </SelectField>

      <SelectField
        label="Availability"
        value={filters.availability ?? ""}
        onChange={(event) => onChange({ availability: (event.target.value || null) as Availability | null })}
      >
        <option value="">Any availability</option>
        {AVAILABILITY.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>
    </div>
  );
}
