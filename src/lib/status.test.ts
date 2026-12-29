import { describe, expect, it } from "vitest";
import {
  APPLICATION_TRANSITIONS,
  LISTING_TRANSITIONS,
  REQUEST_TRANSITIONS,
  canTransition,
  isPubliclyVisible,
  nextStatuses,
} from "@/lib/status";

describe("listing state machine", () => {
  it("moves draft to pending to approved", () => {
    expect(canTransition(LISTING_TRANSITIONS, "draft", "pending")).toBe(true);
    expect(canTransition(LISTING_TRANSITIONS, "pending", "approved")).toBe(true);
  });

  it("does not allow a draft to jump straight to approved", () => {
    expect(canTransition(LISTING_TRANSITIONS, "draft", "approved")).toBe(false);
  });

  it("allows a rejected listing to be resubmitted", () => {
    expect(canTransition(LISTING_TRANSITIONS, "rejected", "pending")).toBe(true);
  });

  it("treats archived as terminal for public visibility", () => {
    expect(isPubliclyVisible("archived")).toBe(false);
    expect(isPubliclyVisible("approved")).toBe(true);
  });

  it("lists only valid next states", () => {
    expect(nextStatuses(LISTING_TRANSITIONS, "pending").sort()).toEqual(["approved", "rejected"]);
    expect(nextStatuses(LISTING_TRANSITIONS, "archived")).toEqual(["draft"]);
  });
});

describe("request state machine", () => {
  it("requires review before matching", () => {
    expect(canTransition(REQUEST_TRANSITIONS, "submitted", "matched")).toBe(true);
    expect(canTransition(REQUEST_TRANSITIONS, "draft", "matched")).toBe(false);
  });

  it("makes closed terminal", () => {
    expect(nextStatuses(REQUEST_TRANSITIONS, "closed")).toEqual([]);
  });
});

describe("application state machine", () => {
  it("lets a rejected application be resubmitted", () => {
    expect(canTransition(APPLICATION_TRANSITIONS, "rejected", "pending")).toBe(true);
  });

  it("does not let an approved application change", () => {
    expect(nextStatuses(APPLICATION_TRANSITIONS, "approved")).toEqual([]);
  });
});
