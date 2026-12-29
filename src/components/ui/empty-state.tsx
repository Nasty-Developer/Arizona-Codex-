import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface px-6 py-12 shadow-e1 text-center">
      <span className="relative mb-1 flex size-14 items-center justify-center rounded-full border border-line bg-accent-soft text-accent">
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-full blur-xl"
          style={{ background: "color-mix(in srgb, var(--accent) 26%, transparent)" }}
        />
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="text-xl font-bold text-ink">{title}</h3>
      <p className="max-w-md text-sm text-ink-muted">{body}</p>
      {action}
    </div>
  );
}
