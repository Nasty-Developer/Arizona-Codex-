import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const COLUMNS: Array<{ title: string; links: Array<{ href: string; label: string }> }> = [
  {
    title: "Discover",
    links: [
      { href: "/discover", label: "Browse everything" },
      { href: "/categories", label: "All categories" },
      { href: "/search", label: "Search" },
      { href: "/mobility", label: "Mobility preview" },
    ],
  },
  {
    title: "For customers",
    links: [
      { href: "/help", label: "Help centre" },
      { href: "/requests", label: "My requests" },
      { href: "/orders", label: "Order history" },
      { href: "/account", label: "Account" },
    ],
  },
  {
    title: "For partners",
    links: [
      { href: "/partner", label: "Why Arizona" },
      { href: "/partner/register", label: "Register a business" },
      { href: "/partner/dashboard", label: "Partner workspace" },
      { href: "/partner/settings", label: "Partner settings" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/privacy", label: "Privacy (draft)" },
      { href: "/terms", label: "Terms (draft)" },
      { href: "/admin", label: "Admin demo" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface/60">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-ink-muted">
              Everything you need. One place. Local businesses, services and products with real availability, bookings and reviews.
            </p>
            <p className="mt-4 max-w-xs text-xs text-ink-muted">
              Bookings, enquiries and reviews you create are stored against your account. Payments run in sandbox mode.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">{column.title}</h2>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-ink-soft transition-colors hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Phase 1 prototype. Founder: Tanvi Tapase.</p>
          <p>Privacy and terms pages are placeholders pending legal review.</p>
        </div>
      </div>
    </footer>
  );
}
