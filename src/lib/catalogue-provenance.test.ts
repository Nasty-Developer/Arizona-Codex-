import { describe, expect, it } from "vitest";
import { isSampleBusiness } from "./catalogue-provenance";
describe("catalogue provenance", () => {
  it("discloses known seeded records even when the API flag is false", () => {
    expect(isSampleBusiness({ slug: "studio-meridian", is_sample: false })).toBe(true);
    expect(isSampleBusiness({ slug: "test-kitchen-my67uh3w" })).toBe(true);
  });
  it("honours an explicit sample flag and does not classify unrelated businesses by name", () => {
    expect(isSampleBusiness({ slug: "new-sample", is_sample: true })).toBe(true);
    expect(isSampleBusiness({ slug: "new-studio", is_sample: false })).toBe(false);
  });
});
