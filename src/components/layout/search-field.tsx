"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { useDemo } from "@/lib/store/demo-store";

export function SearchField({
  initialQuery = "",
  placeholder = "Search services, shops, food, freelancers",
  className,
  autoFocus = false,
  onSearched,
}: {
  initialQuery?: string;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  onSearched?: () => void;
}) {
  const [value, setValue] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { addRecentSearch } = useDemo();

  /* "/" jumps to search from anywhere on the page, unless the user is already typing. */
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = value.trim();
    addRecentSearch(term);
    router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
    onSearched?.();
  }

  return (
    <form role="search" onSubmit={submit} className={cn("relative w-full", className)}>
      <label htmlFor="arizona-search" className="sr-only">
        Search Arizona
      </label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
      <input
        id="arizona-search"
        ref={inputRef}
        type="search"
        aria-keyshortcuts="/"
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-24 text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-accent"
      />
      <button
        type="submit"
        className="absolute right-1 top-1 h-9 rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink transition-colors hover:bg-accent-hover"
      >
        Search
      </button>
    </form>
  );
}
