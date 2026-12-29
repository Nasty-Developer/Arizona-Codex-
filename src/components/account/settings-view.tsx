"use client";

import { useState } from "react";
import Link from "next/link";
import { Database, Palette, RotateCcw } from "lucide-react";
import { CITIES } from "@/lib/fixtures/cities";
import { useDemo } from "@/lib/store/demo-store";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { DemoTag } from "@/components/ui/badge";
import { SelectField } from "@/components/ui/field";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { RoleSwitcher } from "@/components/layout/role-switcher";
import { useToast } from "@/components/ui/toast";

export function SettingsView() {
  const { cityId, setCity, resetDemoData, savedIds, cartSummary, requests, applications, partnerListings } = useDemo();
  const { announce } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-semibold text-ink">Settings</h1>
      <p className="mt-1 text-sm text-ink-muted">Preferences and demo data controls. All of this lives in your browser.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="appearance-heading" className="rounded-xl border border-line bg-surface p-5">
          <h2 id="appearance-heading" className="flex items-center gap-2 text-base font-semibold text-ink">
            <Palette className="size-4 text-ink-muted" aria-hidden="true" />
            Appearance
          </h2>
          <p className="mt-1 text-[13px] text-ink-muted">Theme is stored locally and defaults to your system preference.</p>
          <div className="mt-3">
            <ThemeToggle />
          </div>

          <h3 className="mt-6 text-[13px] font-semibold text-ink">Sample city</h3>
          <p className="mt-1 text-[12px] text-ink-muted">Used for nearby discovery and request records. No geolocation is requested.</p>
          <div className="mt-2 max-w-xs">
            <SelectField label="City" value={cityId} onChange={(event) => setCity(event.target.value)}>
              {CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name} · {city.region}
                </option>
              ))}
            </SelectField>
          </div>
        </section>

        <section aria-labelledby="role-heading" className="rounded-xl border border-line bg-surface p-5">
          <h2 id="role-heading" className="text-base font-semibold text-ink">
            Role preview
          </h2>
          <p className="mt-1 text-[13px] text-ink-muted">
            Switch which demo surface you see. This is a UI demonstration, not authorization.
          </p>
          <RoleSwitcher className="mt-3 border-0 bg-transparent p-0" />
        </section>

        <section aria-labelledby="data-heading" className="rounded-xl border border-line bg-surface p-5 lg:col-span-2">
          <h2 id="data-heading" className="flex items-center gap-2 text-base font-semibold text-ink">
            <Database className="size-4 text-ink-muted" aria-hidden="true" />
            Demo data
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-4">
            {[
              { label: "Saved items", value: savedIds.length },
              { label: "Cart lines", value: cartSummary.itemCount },
              { label: "Requests", value: requests.length },
              { label: "Partner listings", value: partnerListings.length },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-line bg-surface-2 p-3">
                <p className="text-xl font-semibold text-ink">{item.value}</p>
                <p className="text-[12px] text-ink-muted">{item.label}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 max-w-2xl text-[13px] text-ink-muted">
            Stored under the key <code className="rounded bg-surface-2 px-1 py-0.5 text-[12px]">arizona.demo.v1</code>. Free-text
            notes are never persisted. Applications on file: {applications.length}.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(true)}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset demo data
            </Button>
            <Link href="/help" className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-accent underline-offset-2 hover:underline">
              How data is handled
            </Link>
          </div>
          <DemoTag className="mt-3" label="Local storage only" />
        </section>
      </div>

      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Reset all demo data?"
        description="This clears saved items, cart, requests, applications, partner listings and your theme choice. It cannot be undone."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemoData();
                setConfirmOpen(false);
                announce("Demo data reset");
              }}
            >
              Reset everything
            </Button>
          </>
        }
      />
    </div>
  );
}
