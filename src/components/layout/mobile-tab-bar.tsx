"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Compass, House, Bookmark, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";
import { useDemo } from "@/lib/store/demo-store";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/requests", label: "Requests", icon: ClipboardList },
  { href: "/account", label: "Account", icon: UserRound },
];

export function MobileTabBar() {
  const pathname = usePathname();
  const { savedIds, requests, hydrated } = useDemo();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          const badge =
            tab.href === "/saved" ? (hydrated ? savedIds.length : 0) : tab.href === "/requests" ? (hydrated ? requests.length : 0) : 0;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                  active ? "text-accent font-bold" : "text-ink-muted",
                )}
              >
                <Icon className="size-[22px]" aria-hidden="true" />
                {tab.label}
                {badge > 0 ? (
                  <span className="absolute right-1/4 top-2 inline-flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-semibold leading-4 text-accent-ink">
                    {badge}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
