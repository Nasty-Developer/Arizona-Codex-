import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

describe("Arizona startup", () => {
  const script = readFileSync("src/app/layout.tsx", "utf8").match(/const THEME_SCRIPT = `([\s\S]+?)`;/)?.[1] ?? "";
  function boot(seen: boolean, reduced: boolean) {
    const root = { dataset: {} as Record<string,string>, style: {} };
    runInNewContext(script, {
      document: { documentElement: root },
      sessionStorage: { getItem: (key: string) => seen && key === "arizona.intro.v1" ? "1" : null },
      localStorage: { getItem: () => '{"theme":"dark"}' },
      matchMedia: () => ({ matches: reduced }),
    });
    return root.dataset;
  }
  it("shows the ribbon on first visit in the selected theme", () => {
    expect(boot(false, false)).toEqual({ intro: "start", theme: "dark" });
  });
  it("skips the intro on return visits and for reduced motion", () => {
    expect(boot(true, false).intro).toBeUndefined();
    expect(boot(false, true).intro).toBeUndefined();
  });
});
