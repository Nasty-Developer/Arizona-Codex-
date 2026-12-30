"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardList, FileCheck2, LayoutDashboard, PackageCheck, TrendingUp } from "lucide-react";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/applications", label: "Applications", icon: FileCheck2 },
  { href: "/admin/listings", label: "Listings", icon: PackageCheck },
  { href: "/admin/requests", label: "Bookings", icon: ClipboardList },
  { href: "/admin/growth", label: "Growth", icon: TrendingUp },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
];

export function AdminNav({ counts = {} }: { counts?: Record<string, number> }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin sections" className="lg:sticky lg:top-36 lg:self-start">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {LINKS.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          const count = counts[link.href] ?? 0;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 w-full items-center gap-2 rounded-lg px-3 text-[13px] whitespace-nowrap transition-colors",
                  active ? "bg-surface text-ink shadow-e1" : "text-ink-muted hover:bg-surface-2 hover:text-ink",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {link.label}
                {count > 0 ? (
                  <span className="ml-auto rounded-full bg-accent px-1.5 text-[10px] font-semibold leading-4 text-accent-ink">{count}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
