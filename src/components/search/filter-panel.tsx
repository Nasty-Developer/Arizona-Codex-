"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

export function FilterPanel({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <>
    <h2 className="hidden items-center gap-2 font-semibold lg:flex"><SlidersHorizontal className="size-5" aria-hidden="true" />Filters</h2>
    <button type="button" aria-expanded={open} aria-controls="catalog-controls" onClick={() => setOpen(!open)}
      className="flex min-h-11 w-full items-center gap-2 font-semibold lg:hidden">
      <SlidersHorizontal className="size-5" aria-hidden="true" />Filters
      <ChevronDown className={open ? "ml-auto rotate-180" : "ml-auto"} aria-hidden="true" />
    </button>
    <div id="catalog-controls" className={open ? "pb-2" : "hidden lg:block"}>{children}</div>
  </>;
}
