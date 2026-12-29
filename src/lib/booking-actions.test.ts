import { describe, expect, it } from "vitest";
import { allowedBookingStatuses } from "./booking-actions";

describe("booking action affordances", () => {
  it("lets providers decide new bookings", () => {
    expect(allowedBookingStatuses("requested", "provider")).toEqual(["confirmed", "declined"]);
  });
  it("lets providers complete, cancel or mark no-show only after confirmation", () => {
    expect(allowedBookingStatuses("confirmed", "provider")).toEqual(["completed", "no_show", "cancelled"]);
  });
  it("permits customers to cancel open bookings only", () => {
    expect(allowedBookingStatuses("requested", "customer")).toEqual(["cancelled"]);
    expect(allowedBookingStatuses("confirmed", "customer")).toEqual(["cancelled"]);
  });
  it.each(["declined", "cancelled", "completed", "no_show", "invalid"])("has no actions in terminal/unknown state %s", value => {
    expect(allowedBookingStatuses(value, "provider")).toEqual([]);
    expect(allowedBookingStatuses(value, "customer")).toEqual([]);
  });
});
