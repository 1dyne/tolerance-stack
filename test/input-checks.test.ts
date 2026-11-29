import { describe, expect, it } from "vitest";
import { checkTolerances, analyzeStack } from "../src/index.js";

describe("input checks: a missing value is never a pass", () => {
  it("a contributor without tolerance or preset skips the stack's rules", () => {
    const r = checkTolerances({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 1, direction: 1 }], requirement: { min: 0, label: "x" } }] });
    expect(r.findings).toEqual([]);
    expect(r.skipped.map((s) => s.ruleId)).toContain("fit-fails");
    expect(r.skipped[0]!.why).toMatch(/no tolerance and no preset/);
    expect(r.analyses).toEqual([]);
  });
  it.each([
    [{ id: "a", nominal: Number.NaN, tolerance: 0.1, direction: 1 }, /nominal/],
    [{ id: "a", nominal: 1, tolerance: -0.1, direction: 1 }, /≥ 0/],
    [{ id: "a", nominal: 1, tolerance: 0.1, direction: 2 }, /direction/],
    [{ id: "a", nominal: 1, preset: "nope", direction: 1 }, /unknown preset/],
    [{ id: "a", nominal: 1, tolerance: { plus: -0.3, minus: 0.1 }, direction: 1 }, /empty/],
    [{ id: "a", nominal: 1, tolerance: 0.1, direction: 1, distribution: { kind: "normal", cpk: 0 } }, /cpk/]
  ])("rejects %j", (c, why) => {
    const r = analyzeStack({ id: "s", contributors: [c as never] });
    expect("skipped" in r && r.skipped).toMatch(why);
  });
  it("duplicate contributor ids and inverted requirements are rejected", () => {
    expect(analyzeStack({ id: "s", contributors: [{ id: "a", nominal: 1, tolerance: 0, direction: 1 }, { id: "a", nominal: 1, tolerance: 0, direction: 1 }] })).toMatchObject({ skipped: expect.stringMatching(/twice/) });
    expect(analyzeStack({ id: "s", contributors: [{ id: "a", nominal: 1, tolerance: 0, direction: 1 }], requirement: { min: 2, max: 1, label: "x" } })).toMatchObject({ skipped: expect.stringMatching(/above/) });
  });
  it("a stack without requirement still analyses, but fit rules are skipped", () => {
    const r = checkTolerances({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 1, tolerance: 0.1, direction: 1 }] }] });
    expect(r.analyses).toHaveLength(1);
    expect(r.skipped.map((s) => s.ruleId).sort()).toEqual(["fit-fails", "fit-fails-sometimes", "nominal-fails", "suggested-fix"]);
  });
  it("empty input skips everything", () => {
    expect(checkTolerances({ stacks: [] }).skipped.length).toBeGreaterThan(0);
  });
});
