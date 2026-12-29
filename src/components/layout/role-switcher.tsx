"use client";

import { ShieldQuestion } from "lucide-react";
import { useDemo } from "@/lib/store/demo-store";
import type { DemoRole } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

const ROLES: Array<{ value: DemoRole; label: string }> = [
  { value: "customer", label: "Customer" },
  { value: "business", label: "Business" },
  { value: "admin", label: "Admin" },
];

export function RoleSwitcher({ className }: { className?: string }) {
  const { role, setRole } = useDemo();
  const { announce } = useToast();

  return (
    <div className={cn("rounded-lg border border-line bg-surface-2/60 p-2", className)}>
      <div className="flex items-center gap-1.5 px-1 pb-2 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
        <ShieldQuestion className="size-3.5" aria-hidden="true" />
        Role preview (demo only)
      </div>
      <div role="group" aria-label="Preview role" className="flex gap-1">
        {ROLES.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={role === option.value}
            onClick={() => {
              setRole(option.value);
              announce(`Previewing as ${option.label.toLowerCase()}. This is not real authorization.`);
            }}
            className={cn(
              "h-9 flex-1 rounded-md text-[13px] font-medium transition-colors",
              role === option.value ? "bg-surface text-ink shadow-e1" : "text-ink-muted hover:text-ink",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="px-1 pt-2 text-[11px] text-ink-muted">
        Switching role only changes what the demo shows. Phase 2 adds server-side role checks.
      </p>
    </div>
  );
}
