import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  /** Use "h1" when the section heading is the page title, so each route keeps one h1. */
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
            <span aria-hidden="true" className="h-px w-6 bg-accent/60" />
            {eyebrow}
          </p>
        ) : null}
        <Heading className="text-[1.35rem] font-bold leading-tight text-ink sm:text-[1.7rem]">{title}</Heading>
        {description ? <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
