"use client";

import { useState } from "react";
import { useDemo } from "@/lib/store/demo-store";
import { CITIES, cityById } from "@/lib/fixtures/cities";
import { Button } from "@/components/ui/button";
import { DemoTag } from "@/components/ui/badge";
import { CheckboxField, SelectField, TextField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

export function PartnerSettings() {
  const { applications, cityId } = useDemo();
  const { announce } = useToast();
  const application = applications[0] ?? null;
  const [name, setName] = useState(application?.businessName ?? "");
  const [city, setCity] = useState(application?.cityId ?? cityId);
  const [area, setArea] = useState(application?.area ?? cityById(cityId).areas[0] ?? "");
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-ink">Partner settings</h1>
        <DemoTag label="Session only" />
      </div>
      <p className="mt-1 max-w-2xl text-sm text-ink-muted">
        These fields shape the demo workspace. They are not written to storage in Phase 1, so they reset on reload. No
        banking, tax or payout information is requested at any point.
      </p>

      <div className="mt-6 max-w-xl space-y-4 rounded-xl border border-line bg-surface p-5">
        <TextField label="Business name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Copperline Home Care" />
        <SelectField
          label="City"
          value={city}
          onChange={(event) => {
            setCity(event.target.value);
            setArea(cityById(event.target.value).areas[0] ?? "");
          }}
        >
          {CITIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </SelectField>
        <SelectField label="Primary service area" value={area} onChange={(event) => setArea(event.target.value)}>
          {cityById(city).areas.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </SelectField>
        <CheckboxField
          label="Notify me about demo requests"
          description="Simulated preference. No email is sent in this phase."
          checked={emailUpdates}
          onChange={setEmailUpdates}
        />
        <div className="flex items-center gap-3 border-t border-line pt-4">
          <Button
            onClick={() => {
              setSaved(true);
              announce("Demo partner settings applied for this session");
            }}
          >
            Save demo settings
          </Button>
          {saved ? <span className="text-[12px] font-medium text-success">Applied for this session</span> : null}
        </div>
      </div>

      <p className="mt-6 max-w-xl text-[12px] text-ink-muted">
        Commission, billing, payouts and financial onboarding are explicitly out of scope. A 2% commission on eligible
        completed marketplace transactions is described as a proposed future business model.
      </p>
    </div>
  );
}
