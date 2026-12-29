import type { ApplicationStatus, ModerationStatus, RequestStatus } from "@/lib/types";

/**
 * Explicit state machines for demo content. Kept pure and unit tested so the
 * partner and admin surfaces cannot drift into inconsistent states.
 */

export const LISTING_TRANSITIONS: Record<ModerationStatus, ModerationStatus[]> = {
  draft: ["pending"],
  pending: ["approved", "rejected"],
  approved: ["archived"],
  rejected: ["pending", "archived"],
  archived: ["draft"],
};

export const REQUEST_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  draft: ["submitted", "closed"],
  submitted: ["reviewing", "matched", "closed"],
  reviewing: ["matched", "closed"],
  matched: ["closed"],
  closed: [],
};

export const APPLICATION_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  draft: ["pending"],
  pending: ["approved", "rejected"],
  approved: [],
  rejected: ["pending"],
};

export function canTransition<S extends string>(map: Record<S, S[]>, from: S, to: S): boolean {
  return (map[from] ?? []).includes(to);
}

export function nextStatuses<S extends string>(map: Record<S, S[]>, from: S): S[] {
  return map[from] ?? [];
}

/** Only approved listings are visible in public discovery. */
export function isPubliclyVisible(status: ModerationStatus): boolean {
  return status === "approved";
}

export const LISTING_STATUS_LABEL: Record<ModerationStatus, string> = {
  draft: "Draft",
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  archived: "Archived",
};

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  draft: "Draft",
  submitted: "Submitted (demo)",
  reviewing: "Reviewing",
  matched: "Matched",
  closed: "Closed",
};

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  draft: "Draft",
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
};

export const REQUEST_STATUS_ORDER: RequestStatus[] = ["draft", "submitted", "reviewing", "matched", "closed"];
