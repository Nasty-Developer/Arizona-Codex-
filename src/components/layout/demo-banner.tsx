"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { usePathname } from "next/navigation";

export function DemoBanner() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <div className="border-b border-line bg-surface-2/70">
      <div className="container-page flex flex-wrap items-center gap-x-2 gap-y-1 py-2 text-[12px] text-ink-muted">
        <Info className="size-3.5 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-medium text-ink-soft">Live marketplace.</span> Listings, prices and ratings come from the
          database. Payments run in sandbox mode, so no card is charged.
        </p>
        {isAdmin ? <p className="font-medium text-ink-soft">Every admin action is role-checked and audited.</p> : null}
        <Link href="/help" className="ml-auto hidden font-medium text-accent underline-offset-2 hover:underline sm:inline">
          How it works
        </Link>
      </div>
    </div>
  );
}
