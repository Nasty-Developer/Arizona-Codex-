import type { LucideIcon } from "lucide-react";

export type Stat = { label: string; value: string | number; hint?: string; icon: LucideIcon };

export function AdminStats({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
            <div className="flex items-center justify-between">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">{stat.label}</dt>
              <Icon className="size-3.5 text-ink-muted" aria-hidden="true" />
            </div>
            <dd className="mt-2 text-[1.5rem] font-extrabold leading-none tracking-tight text-ink">{stat.value}</dd>
            {stat.hint ? <p className="mt-1 text-[11px] text-ink-muted">{stat.hint}</p> : null}
          </div>
        );
      })}
    </dl>
  );
}
