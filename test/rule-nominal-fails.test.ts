import { describe, expect, it } from "vitest";
import { checkTolerances, RULES } from "../src/index.js";
import { pocket } from "./fixtures/stacks.js";

const run = (s: ReturnType<typeof pocket>) => checkTolerances({ stacks: [s] }).findings;

describe("rule nominal-fails", () => {
  it("is arithmetic, not an assumption", () => {
    expect(RULES.find((r) => r.id === "nominal-fails")).toMatchObject({ assumption: false });
  });
  it("silent when the nominal gap meets the requirement (even if the worst case fails)", () => {
    const f = run(pocket(0.5, 0.3, { min: 0, label: "들어가야 해요" }));
    expect(f.some((x) => x.ruleId === "nominal-fails")).toBe(false);
    expect(f.some((x) => x.ruleId === "fit-fails")).toBe(true);
  });
  it("blocked when the design as drawn does not fit (gap 0.5, need ≥ 0.6); fit-fails does not repeat it", () => {
    const f = run(pocket(0.1, 0.1, { min: 0.6, label: "들어가야 해요" }));
    const n = f.filter((x) => x.ruleId === "nominal-fails");
    expect(n).toHaveLength(1);
    expect(n[0]!.severity).toBe("blocked");
    expect(n[0]!.message).toContain("설계 치수 그대로 만들어도");
    expect(n[0]!.message).toContain("0.60mm 이상을 벗어나요");
    expect(f.some((x) => x.ruleId === "fit-fails" || x.ruleId === "fit-fails-sometimes")).toBe(false);
  });
  it("warning for a 'should' side", () => {
    const f = run(pocket(0.1, 0.1, { min: 0, max: 0.4, label: "들어감", maxLabel: "덜컹거리지 않음", maxKind: "should" }));
    expect(f.find((x) => x.ruleId === "nominal-fails")!.severity).toBe("warning");
  });
});
