"use client";

import { useRouter, useSearchParams } from "next/navigation";

const SORTS = [
  { value: "relevance", label: "Most relevant" },
  { value: "rating", label: "Rating (includes samples)" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "distance", label: "Distance (when available)" },
  { value: "newest", label: "Newest" },
];

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const params = useSearchParams();

  return (
    <label className="inline-flex items-center gap-2 text-[12px] text-ink-muted">
      <span className="sr-only">Sort results</span>
      <select
        value={value}
        onChange={(event) => {
          const next = new URLSearchParams(params.toString());
          if (event.target.value === "relevance") next.delete("sort");
          else next.set("sort", event.target.value);
          next.delete("page");
          router.push(`?${next.toString()}`);
        }}
        className="h-11 max-w-[13rem] rounded-lg border border-line bg-surface px-3 text-[13px] text-ink-soft"
      >
        {SORTS.map((sort) => (
          <option key={sort.value} value={sort.value}>
            {sort.label}
          </option>
        ))}
      </select>
    </label>
  );
}
