"use client";

import { Plus } from "lucide-react";
import { formatInr } from "@/lib/format";
import { useDemo } from "@/lib/store/demo-store";
import type { Listing, MenuItem } from "@/lib/types";
import { useToast } from "@/components/ui/toast";

const DIETARY_LABEL: Record<string, string> = {
  veg: "Veg",
  vegan: "Vegan",
  jain: "Jain",
  "gluten-free": "Gluten free",
};

export function MenuList({
  restaurant,
  sections,
}: {
  restaurant: Listing;
  sections: Array<{ section: string; items: MenuItem[] }>;
}) {
  const { addToCart } = useDemo();
  const { announce } = useToast();

  return (
    <div className="space-y-6">
      {sections.map((group) => (
        <section key={group.section} aria-labelledby={`menu-${group.section}`}>
          <h3 id={`menu-${group.section}`} className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
            {group.section}
          </h3>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {group.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-medium text-ink">{item.name}</p>
                    {item.dietary.map((tag) => (
                      <span key={tag} className="rounded-full border border-line px-1.5 py-0.5 text-[10px] text-ink-muted">
                        {DIETARY_LABEL[tag] ?? tag}
                      </span>
                    ))}
                  </div>
                  <p className="mt-0.5 text-[13px] text-ink-muted">{item.description}</p>
                  <p className="mt-1 text-[13px] font-medium text-ink-soft">{formatInr(item.priceInr)}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Add ${item.name} to demo cart`}
                  onClick={() => {
                    addToCart(restaurant.id, 1, { menuItemId: item.id, label: `${restaurant.title} — ${item.name}`, unitPriceInr: item.priceInr });
                    announce(`${item.name} added to the demo cart`);
                  }}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
