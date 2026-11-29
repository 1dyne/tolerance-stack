import { describe, expect, it } from "vitest";
import { checkTolerances } from "../src/index.js";
import { pocket } from "./fixtures/stacks.js";

const run = (s: ReturnType<typeof pocket>, locale: "ko" | "en" = "ko") => checkTolerances({ stacks: [s] }, { locale }).findings.filter((f) => f.ruleId === "fit-fails");

describe("rule fit-fails", () => {
  it("passes when the worst case meets the requirement", () => {
    expect(run(pocket(0.2, 0.2, { min: 0, label: "들어가야 해요" }))).toEqual([]);
  });
  it("blocked when worst case AND RSS fail a must requirement (0.5 ± 0.8, RSS ± 0.57, need ≥ 0)", () => {
    const f = run(pocket(0.5, 0.3, { min: 0, label: "들어가야 해요" }));
    expect(f).toHaveLength(1);
    expect(f[0]!.severity).toBe("blocked");
    expect(f[0]!.affected).toContain("pocket.pocket");
    expect(f[0]!.message).toMatch(/^틈이 모자라요\. \d+개를 만들면 약 \d+개는 ‘들어가야 해요’를 못 지켜요\.$/);
    expect(f[0]!.evidence).toContain("통계(RSS 3σ) −0.08~1.08mm");
    expect(f[0]!.fix).toBeTruthy();
  });
  it("only warning for a 'should' requirement", () => {
    expect(run(pocket(0.5, 0.3, { min: 0, label: "x", kind: "should" }))[0]!.severity).toBe("warning");
  });
  it("not blocked when the worst-case violation is within the stated uncertainty", () => {
    // worst case 0.5 − 0.6 = −0.1, RSS 0.5 − 0.42 > 0 → not fit-fails anyway; push RSS to fail with tighter req
    const s = pocket(0.3, 0.3, { min: 0.1, label: "x" }, { uncertaintyMm: 0.2 });
    // worst case −0.1 vs 0.1 → violation 0.2 ≤ uncertainty 0.2
    expect(run(s)).toEqual([]);
  });
  it("max side uses maxKind / maxLabel", () => {
    const f = run(pocket(0.5, 0.3, { min: -5, max: 0.6, label: "들어감", maxLabel: "덜컹거림", maxKind: "should" }));
    expect(f[0]!.severity).toBe("warning");
    expect(f[0]!.message).toContain("틈이 너무 커요");
    expect(f[0]!.evidence).toContain("덜컹거림");
  });
});
