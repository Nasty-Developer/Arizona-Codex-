"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { useDemo, type ThemeChoice } from "@/lib/store/demo-store";
import { useToast } from "@/components/ui/toast";

const OPTIONS: Array<{ value: ThemeChoice; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme, hydrated } = useDemo();
  const { announce } = useToast();

  if (compact) {
    const isDark = theme === "dark";
    return (
      <button
        type="button"
        aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
        onClick={() => {
          setTheme(isDark ? "light" : "dark");
          announce(`${isDark ? "Light" : "Dark"} theme applied`);
        }}
        className="inline-flex size-11 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
      >
        {isDark ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="inline-flex items-center gap-0.5 rounded-full border border-line bg-surface-2 p-0.5"
    >
      {OPTIONS.map((option) => {
        const Icon = option.icon;
        const active = hydrated && theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={`${option.label} theme`}
            onClick={() => {
              setTheme(option.value);
              announce(`${option.label} theme applied`);
            }}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-full transition-colors",
              active ? "bg-surface text-ink shadow-e1" : "text-ink-muted hover:text-ink",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
