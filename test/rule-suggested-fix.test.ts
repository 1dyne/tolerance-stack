import { describe, expect, it } from "vitest";
import { checkTolerances, planFix, analyzeStack } from "../src/index.js";
import type { StackAnalysis } from "../src/types.js";
import { pocket } from "./fixtures/stacks.js";

const run = (s: ReturnType<typeof pocket>, locale: "ko" | "en" = "en") => checkTolerances({ stacks: [s] }, { locale }).findings.filter((f) => f.ruleId === "suggested-fix");

describe("rule suggested-fix", () => {
  it("no fix when the stack passes", () => {
    expect(run(pocket(0.2, 0.2, { min: 0, label: "x" }))).toEqual([]);
  });
  it("open the gap by the worst-case shortfall, or tighten the biggest contributor", () => {
    // 0.5 ± 0.6 vs ≥ 0 → open by 0.10; tighten pocket ±0.3 → ±0.2
    const plan = planFix(analyzeStack(pocket(0.3, 0.3, { min: 0, label: "x" }), { monteCarlo: { samples: 0 } }) as StackAnalysis);
    expect(plan.shiftForAll).toBeCloseTo(0.1, 9);
    expect(plan.shiftForMost).toBe(0);
    expect(plan.tighten).toMatchObject({ fromHalf: 0.3, toHalf: 0.2, feasible: true });
    const f = run(pocket(0.3, 0.3, { min: 0, label: "x" }))[0]!;
    expect(f.severity).toBe("info");
    expect(f.fix).toMatch(/^Open the gap by 0\.10 mm and every build fits\./);
  });
  it("a window narrower than the tolerance sum cannot be fixed by moving a nominal; a hand-placed part gets the locating-feature advice", () => {
    const s = pocket(0.5, 0.3, { min: 0, max: 0.8, label: "x" });
    s.contributors[0] = { ...s.contributors[0]!, adjustable: true } as never;
    const plan = planFix(analyzeStack(s, { monteCarlo: { samples: 0 } }) as StackAnalysis);
    expect(plan.windowTooNarrow).toBe(true);
    expect(plan.shiftForAll).toBeNull();
    expect(plan.suggestAdjustable).toBe(true);
    expect(run(s)[0]!.fix).toMatch(/^Print a ledge or slot that locates the part instead of taping it by hand\./);
  });
});

describe("suggested-fix: message vs fix", () => {
  it("message states what is wrong and the shortfall; fix is the action only", () => {
    const ko = checkTolerances({ stacks: [pocket(0.3, 0.3, { min: 0, label: "보드가 들어가야 해요" })] }).findings.find((f) => f.ruleId === "suggested-fix")!;
    expect(ko.message).not.toBe(ko.fix);
    expect(ko.message).toBe("가장 나쁜 경우 틈이 0.10mm 모자라요.");
    expect(ko.evidence).toContain("통계(RSS) 0.08mm 여유");
    expect(ko.fix).toMatch(/^틈을 0\.10mm 넓히면 모두 맞아요/);
    expect(ko.fix).not.toContain("모자라요");
    const en = run(pocket(0.3, 0.3, { min: 0, label: "x", labelEn: "board must fit" }))[0]!;
    expect(en.message).toBe("In the worst case the gap is 0.10 mm too small.");
    expect(en.fix).not.toContain("short");
  });
});
