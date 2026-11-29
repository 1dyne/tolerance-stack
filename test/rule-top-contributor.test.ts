import { describe, expect, it } from "vitest";
import { checkTolerances } from "../src/index.js";
import { pocket } from "./fixtures/stacks.js";

const run = (s: ReturnType<typeof pocket>) => checkTolerances({ stacks: [s] }, { locale: "en" }).findings.filter((f) => f.ruleId === "top-contributor");

describe("rule top-contributor", () => {
  it("silent when nothing varies", () => {
    expect(run(pocket(0, 0, { min: 0, label: "x" }))).toEqual([]);
  });
  it("names the dimension with the biggest share (pocket ±0.3 vs board ±0.1 → 75 %)", () => {
    const f = run(pocket(0.3, 0.1, { min: 0, label: "x" }));
    expect(f).toHaveLength(1);
    expect(f[0]!.affected).toEqual(["pocket", "pocket.pocket"]);
    expect(f[0]!.message).toContain("75%");
    expect(f[0]!.severity).toBe("info");
  });
});
