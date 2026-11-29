import { describe, expect, it } from "vitest";
import { quickFit, checkTolerances, analyzeStack } from "../src/index.js";
import type { StackAnalysis } from "../src/types.js";

describe("quickFit (sparse data)", () => {
  it("part size + pocket size + process preset is enough for a first answer, and says what was assumed", () => {
    const s = quickFit({ id: "q", kind: "pocket", part: { sizeMm: 24, label: "ATOMS3 Lite" }, space: { sizeMm: 24.4 }, spacePreset: "fdm-desktop" });
    const a = analyzeStack(s, { monteCarlo: { samples: 0 } }) as StackAnalysis;
    expect(a.nominal).toBeCloseTo(0.4, 9);
    // fdm-desktop ±0.2 (≤ 50 mm) + module-outline ±0.2
    expect(a.worstCase.min).toBeCloseTo(0, 9);
    expect(s.assumed!.length).toBe(2);
    const f = checkTolerances({ stacks: [s] }).findings.find((x) => x.ruleId === "assumed-tolerance")!;
    expect(f.message).toContain("2가지를 가정했어요");
  });
  it("outer size and wall from a housing plan (Dalgrak enclosure + region toleranceMm)", () => {
    // outer 28 − 2 × 2 = 24 inner; ±0.3 on each made dimension; board 23.5 ±0.1
    const s = quickFit({ id: "q", kind: "pocket", part: { sizeMm: 23.5, toleranceMm: 0.1, label: "보드" }, space: { outerMm: 28, wallMm: 2 }, spaceToleranceMm: 0.3, maxPlay: 1.2 });
    const a = analyzeStack(s, { monteCarlo: { samples: 0 } }) as StackAnalysis;
    expect(a.nominal).toBeCloseTo(0.5, 9);
    expect(a.worstCase.min).toBeCloseTo(0.5 - 1.0, 9);
    expect(s.assumed![0]).toBe("자리 폭을 바깥 크기 28mm에서 벽 2mm × 2를 빼서 구했어요");
    const r = checkTolerances({ stacks: [s] });
    expect(r.findings.some((x) => x.ruleId === "fit-fails-sometimes" || x.ruleId === "fit-fails")).toBe(true);
  });
  it("without any tolerance for the space the stack is skipped, not passed", () => {
    const s = quickFit({ id: "q", kind: "lid", part: { sizeMm: 18 }, space: { sizeMm: 19 } });
    const r = checkTolerances({ stacks: [s] });
    expect(r.analyses).toEqual([]);
    expect(r.skipped.some((x) => x.ruleId === "nominal-fails")).toBe(true);
  });
  it("hole kind uses diameters and keeps JSON shape", () => {
    const s = quickFit({ id: "q", kind: "hole", part: { sizeMm: 3, preset: "screw-major-6g", label: "M3 나사" }, space: { sizeMm: 3.4 }, spacePreset: "it13" });
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
    expect((analyzeStack(s) as StackAnalysis).worstCase.min).toBeGreaterThan(0);
  });
});
