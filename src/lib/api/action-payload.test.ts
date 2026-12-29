import { describe, expect, it } from "vitest";
import { actionPayload } from "./action-payload";

describe("route-controlled API action", () => {
  it("keeps the URL action, even when the request repeats it", () => {
    expect(actionPayload("catalog.search", { action: "catalog.search", q: "cleaning" }))
      .toEqual({ action: "catalog.search", q: "cleaning" });
  });
  it("rejects a request trying to override the URL action", () => {
    expect(actionPayload("catalog.search", { action: "admin.stats" })).toBeNull();
  });
  it.each([null, undefined, [], "text", 42, true])("rejects non-object JSON (%s)", value => {
    expect(actionPayload("catalog.search", value)).toBeNull();
  });
  it("handles a normal empty JSON object", () => {
    expect(actionPayload("auth.me", {})).toEqual({ action: "auth.me" });
  });
});
