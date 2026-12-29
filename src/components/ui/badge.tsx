import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ApplicationStatus, Availability, ModerationStatus, RequestStatus } from "@/lib/types";
import { APPLICATION_STATUS_LABEL, LISTING_STATUS_LABEL, REQUEST_STATUS_LABEL } from "@/lib/status";

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ink-soft uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function DemoTag({ className, label = "Demo data" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2/80 px-2.5 py-1 text-[11px] font-medium text-ink-muted",
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-ink-muted/70" />
      {label}
    </span>
  );
}

const AVAILABILITY_LABEL: Record<Availability, { label: string; className: string }> = {
  available: { label: "Available (sample)", className: "text-success border-success/30 bg-success/10" },
  limited: { label: "Limited (sample)", className: "text-warning border-warning/30 bg-warning/10" },
  unavailable: { label: "Unavailable (sample)", className: "text-danger border-danger/30 bg-danger/10" },
};

export function AvailabilityPill({ availability }: { availability: Availability }) {
  const meta = AVAILABILITY_LABEL[availability];
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium", meta.className)}>
      {meta.label}
    </span>
  );
}

export function ListingStatusPill({ status }: { status: ModerationStatus }) {
  const tone =
    status === "approved"
      ? "text-success border-success/30 bg-success/10"
      : status === "pending"
        ? "text-warning border-warning/30 bg-warning/10"
        : status === "rejected"
          ? "text-danger border-danger/30 bg-danger/10"
          : "text-ink-muted border-line bg-surface-2";
  return <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium", tone)}>{LISTING_STATUS_LABEL[status]}</span>;
}

export function RequestStatusPill({ status }: { status: RequestStatus }) {
  const tone =
    status === "matched"
      ? "text-success border-success/30 bg-success/10"
      : status === "closed"
        ? "text-ink-muted border-line bg-surface-2"
        : status === "reviewing"
          ? "text-warning border-warning/30 bg-warning/10"
          : "text-accent border-accent/30 bg-accent-soft";
  return <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium", tone)}>{REQUEST_STATUS_LABEL[status]}</span>;
}

export function ApplicationStatusPill({ status }: { status: ApplicationStatus }) {
  const tone =
    status === "approved"
      ? "text-success border-success/30 bg-success/10"
      : status === "pending"
        ? "text-warning border-warning/30 bg-warning/10"
        : status === "rejected"
          ? "text-danger border-danger/30 bg-danger/10"
          : "text-ink-muted border-line bg-surface-2";
  return <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium", tone)}>{APPLICATION_STATUS_LABEL[status]}</span>;
}
