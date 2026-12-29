"use client";

import { ArrowUpRight, Clock3, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { useDemo } from "@/lib/store/demo-store";
import { CATEGORIES } from "@/lib/fixtures/categories";
import { CategoryIcon } from "@/components/listings/category-icon";
import { categoryHref, searchHref } from "@/lib/search-navigation";
import { useMarketplaceSearch } from "./search-context";

export function SearchField({
  initialQuery = "", placeholder = "Search Arizona", className, autoFocus = false,
  onSearched, primary = false, label = "Search Arizona",
}: {
  initialQuery?: string; placeholder?: string; className?: string; autoFocus?: boolean;
  onSearched?: () => void; primary?: boolean; label?: string;
}) {
  const { query, setQuery } = useMarketplaceSearch();
  const { recentSearches, clearRecentSearches, addRecentSearch, cityId } = useDemo();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Legacy search view can supply an initial query, without duplicating the input state.
  useEffect(() => { if (initialQuery) setQuery(initialQuery); }, [initialQuery, setQuery]);
  const value = query;
  const term = value.trim().toLowerCase();
  const recent = recentSearches.filter(item => !term || item.toLowerCase().includes(term)).slice(0, 3);
  const categories = CATEGORIES.filter(category => !term || `${category.name} ${category.description}`.toLowerCase().includes(term)).slice(0, term ? 4 : 5);
  const options = [
    ...recent.map(item => ({ title: item, href: searchHref(item, cityId), kind: "recent" as const, icon: "" })),
    ...categories.map(category => ({ title: category.name, href: categoryHref(category.slug, cityId), kind: "category" as const, icon: category.icon })),
  ];
  const isOpen = open && options.length > 0;
  const selected = active >= 0 && active < options.length ? options[active] : undefined;

  useEffect(() => {
    function shortcut(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable=true]")) return;
      const preferred = document.querySelector<HTMLInputElement>("[data-primary-search] input");
      const targetInput = preferred?.getClientRects().length ? preferred : Array.from(document.querySelectorAll<HTMLInputElement>("[data-header-search] input")).find(input => input.getClientRects().length);
      if (targetInput && targetInput === inputRef.current && targetInput.getClientRects().length) {
        event.preventDefault();
        targetInput.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  function navigate(href: string, recentTerm?: string) {
    if (recentTerm) addRecentSearch(recentTerm);
    setOpen(false);
    setActive(-1);
    inputRef.current?.blur();
    router.push(href);
    onSearched?.();
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    if (option.kind === "recent") setQuery(option.title);
    navigate(option.href, option.kind === "recent" ? option.title : undefined);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isOpen && selected) { choose(active); return; }
    navigate(searchHref(value, cityId), value.trim());
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") { event.preventDefault(); setOpen(false); setActive(-1); return; }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      if (options.length) setActive(previous => event.key === "ArrowDown" ? (previous + 1) % options.length : previous <= 0 ? options.length - 1 : previous - 1);
    }
  }

  return (
    <form ref={formRef} role="search" aria-label={label} onSubmit={submit}
      data-primary-search={primary ? "" : undefined}
      onBlur={event => { if (!event.relatedTarget || !formRef.current?.contains(event.relatedTarget as Node)) { setOpen(false); setActive(-1); } }}
      className={cn("relative w-full min-w-0 text-left focus-within:z-30", className)}>
      <div className={cn("search-box flex min-w-0 items-center gap-2 rounded-xl border border-line-strong bg-surface p-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15", primary ? "h-[58px] shadow-e2 sm:h-16" : "h-14")}>
        <Search className="search-icon ml-1 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
        <label htmlFor={id} className="sr-only">{label}</label>
        <input id={id} ref={inputRef} type="search" role="combobox" aria-autocomplete="list"
          aria-expanded={isOpen} aria-controls={isOpen ? `${id}-options` : undefined}
          aria-activedescendant={isOpen && selected ? `${id}-option-${active}` : undefined}
          aria-keyshortcuts="/" value={value} autoFocus={autoFocus} onFocus={() => { setOpen(true); setActive(-1); }}
          onChange={event => { setQuery(event.target.value); setOpen(true); setActive(-1); }} onKeyDown={onKeyDown}
          placeholder={placeholder} autoComplete="off"
          className={cn("min-w-0 flex-1 bg-transparent px-1 text-ink outline-none placeholder:text-ink-muted focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden", "text-base")} />
        {value ? <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); setActive(-1); inputRef.current?.focus(); }} className="grid size-11 shrink-0 place-items-center rounded-md text-ink-muted hover:bg-surface-2"><X className="size-4" aria-hidden="true" /></button> : null}
        <button type="submit" className={cn("shrink-0 rounded-lg bg-accent px-3 font-semibold text-accent-ink hover:bg-accent-hover", primary ? "h-full px-4 text-sm sm:px-6" : "h-11 text-sm")}>Search</button>
      </div>
      {open ? (
        <div className="absolute inset-x-0 top-full z-50 max-h-[45dvh] overflow-y-auto mt-2 rounded-xl border border-line bg-surface p-2 shadow-e3">
          <div className="flex items-center justify-between px-2 py-1 text-xs font-medium text-ink-muted">
            <span>{term ? "Matching categories and searches" : "Search suggestions"}</span>
            {recent.length ? <button type="button" className="rounded p-1 text-accent hover:underline" onClick={() => { clearRecentSearches(); setActive(-1); }}>Clear recent</button> : null}
          </div>
          {options.length ? <ul id={`${id}-options`} role="listbox" aria-label="Search suggestions">
            {options.map((option, index) => (
              <li key={`${option.kind}-${option.title}`} id={`${id}-option-${index}`} role="option" aria-selected={index === active}
                onMouseDown={event => event.preventDefault()} onClick={() => choose(index)}
                className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm text-ink-soft hover:bg-surface-2", index === active && "bg-accent-soft text-ink")}>
                {option.kind === "recent" ? <Clock3 className="size-4 shrink-0" aria-hidden="true" /> : <CategoryIcon name={option.icon} className="size-4 shrink-0" />}
                <span className="min-w-0 flex-1 truncate">{option.title}</span><ArrowUpRight className="size-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
              </li>
            ))}
          </ul> : <p className="px-2 py-3 text-sm text-ink-muted">No category suggestions. Press Enter to search the full catalogue.</p>}
        </div>
      ) : null}
    </form>
  );
}
