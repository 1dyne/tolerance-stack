import { describe, expect, it } from "vitest";
import { checkTolerances } from "../src/index.js";

describe("rule assumed-tolerance", () => {
  it("silent when every tolerance comes from the input", () => {
    const r = checkTolerances({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 5, tolerance: 0.1, direction: 1 }] }] });
    expect(r.findings.filter((f) => f.ruleId === "assumed-tolerance")).toEqual([]);
  });
  it("lists contributors whose preset is an assumption", () => {
    const r = checkTolerances({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 20, preset: "fdm-desktop", direction: 1 }, { id: "b", nominal: 5, tolerance: 0.1, direction: -1 }] }] });
    const f = r.findings.filter((x) => x.ruleId === "assumed-tolerance");
    expect(f).toHaveLength(1);
    expect(f[0]!.affected).toEqual(["s", "s.a"]);
    expect(f[0]!.evidence).toContain("fdm-desktop");
  });
});
