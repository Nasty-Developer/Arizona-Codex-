import { describe, expect, it } from "vitest";
import { trustedWriteOrigin } from "./request-origin";

describe("same-origin write checks", () => {
  const expected = "https://arizonaprojectcodex.vercel.app";
  it("allows the matching browser Origin", () => {
    expect(trustedWriteOrigin(expected, expected, "same-origin")).toBe(true);
  });
  it("rejects cross-site fetch metadata", () => {
    expect(trustedWriteOrigin(expected, expected, "cross-site")).toBe(false);
  });
  it("rejects a foreign Origin despite matching fetch metadata", () => {
    expect(trustedWriteOrigin("https://other.example", expected, "same-site")).toBe(false);
  });
  it("rejects an invalid Origin string", () => {
    expect(trustedWriteOrigin("not a URL", expected, "same-origin")).toBe(false);
  });
  it("permits Origin-less server calls for non-browser API testing", () => {
    expect(trustedWriteOrigin(null, expected, null)).toBe(true);
  });
});
