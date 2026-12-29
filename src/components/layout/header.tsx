"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { CATEGORIES } from "@/lib/fixtures/categories";
import { useDemo } from "@/lib/store/demo-store";
import { Logo } from "@/components/brand/logo";
import { LocationPicker } from "./location-picker";
import { SearchField } from "./search-field";
import { ThemeToggle } from "./theme-toggle";

const PRIMARY_LINKS = [
  { href: "/discover", label: "Discover" },
  { href: "/categories", label: "Categories" },
  { href: "/mobility", label: "Mobility" },
  { href: "/help", label: "Help" },
];

export function Header() {
  const { savedIds, cartSummary, hydrated } = useDemo();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="container-page">
        <div className="flex h-16 items-center gap-3 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)_minmax(0,1fr)] md:gap-4">
          <div className="flex min-w-0 items-center gap-2">
            <Logo />

            <div className="ml-1 hidden lg:block">
              <LocationPicker />
            </div>
          </div>

          <div className="hidden min-w-0 md:block md:w-full md:justify-self-center">
            <SearchField />
          </div>

          <div className="ml-auto flex items-center gap-1.5 md:ml-0 md:justify-self-end">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            <Link
              href="/search"
              className="inline-flex size-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink md:hidden"
              aria-label="Search"
            >
              <Search className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/saved"
              className="relative hidden size-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink sm:inline-flex"
              aria-label={`Saved items${hydrated && savedIds.length > 0 ? `, ${savedIds.length}` : ""}`}
            >
              <Bookmark className="size-4" aria-hidden="true" />
              {hydrated && savedIds.length > 0 ? (
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-accent" aria-hidden="true" />
              ) : null}
            </Link>

            <Link
              href="/cart"
              className="relative inline-flex size-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
              aria-label={`Cart${hydrated && cartSummary.itemCount > 0 ? `, ${cartSummary.itemCount} items` : ", empty"}`}
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              {hydrated && cartSummary.itemCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-4 text-accent-ink">
                  {cartSummary.itemCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/account"
              className="hidden size-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink sm:inline-flex"
              aria-label="Account"
            >
              <UserRound className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/partner"
              className="ml-1 hidden h-11 items-center rounded-full bg-ink px-4 text-[13px] font-medium text-canvas transition-opacity hover:opacity-90 lg:inline-flex"
            >
              List your business
            </Link>

            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-full border border-line text-ink-soft lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="pb-3 md:hidden">
          <SearchField placeholder="Search Arizona" />
        </div>

        <nav aria-label="Categories" className="no-scrollbar -mx-1 hidden overflow-x-auto pb-2 md:block">
          <ul className="flex items-center gap-1">
            {CATEGORIES.map((category) => {
              const href = `/category/${category.slug}`;
              const active = pathname === href;
              return (
                <li key={category.slug}>
                  <Link
                    href={href}
                    className={cn(
                      "inline-flex h-8 items-center rounded-full px-3 text-[13px] whitespace-nowrap transition-colors",
                      active ? "bg-surface-2 font-medium text-ink" : "text-ink-muted hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    {category.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {menuOpen ? (
          <div id="mobile-menu" className="border-t border-line pb-4 pt-3 lg:hidden">
            <div className="mb-3 flex items-center gap-2">
              <LocationPicker />
              <ThemeToggle />
            </div>
            <ul className="grid gap-1">
              {PRIMARY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-md px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-surface-2 hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/partner"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-surface-2 hover:text-ink"
                >
                  List your business
                </Link>
              </li>
            </ul>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
              {CATEGORIES.slice(0, 8).map((category) => (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-[13px] text-ink-muted hover:bg-surface-2 hover:text-ink"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
