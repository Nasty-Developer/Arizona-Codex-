/** Allowed booking status choices for the UI. Backend authorization remains authoritative. */
export type BookingActor = "customer" | "provider";
export type BookingStatus = "requested" | "confirmed" | "declined" | "cancelled" | "completed" | "no_show";
const PROVIDER_NEXT: Record<BookingStatus, BookingStatus[]> = {
  requested: ["confirmed", "declined"],
  confirmed: ["completed", "no_show", "cancelled"],
  declined: [],
  cancelled: [],
  completed: [],
  no_show: [],
};
export function allowedBookingStatuses(status: string, actor: BookingActor): BookingStatus[] {
  if (!(status in PROVIDER_NEXT)) return [];
  if (actor === "customer") {
    return status === "requested" || status === "confirmed" ? ["cancelled"] : [];
  }
  return PROVIDER_NEXT[status as BookingStatus];
}
export const BOOKING_ACTION_LABEL: Record<BookingStatus, string> = {
  requested: "Request",
  confirmed: "Confirm",
  declined: "Decline",
  cancelled: "Cancel",
  completed: "Complete",
  no_show: "Mark no-show",
};
