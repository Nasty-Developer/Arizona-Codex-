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
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line-strong bg-surface/60 px-6 py-16 text-center">
      <span className="relative mb-1 flex size-14 items-center justify-center rounded-full border border-line bg-surface-2 text-ink-soft">
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-full blur-xl"
          style={{ background: "color-mix(in srgb, var(--accent) 26%, transparent)" }}
        />
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="max-w-md text-sm text-ink-muted">{body}</p>
      {action}
    </div>
  );
}
