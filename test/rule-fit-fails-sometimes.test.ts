import { describe, expect, it } from "vitest";
import { checkTolerances } from "../src/index.js";
import { pocket } from "./fixtures/stacks.js";

const run = (s: ReturnType<typeof pocket>, locale: "ko" | "en" = "ko") => checkTolerances({ stacks: [s] }, { locale }).findings.filter((f) => f.ruleId === "fit-fails-sometimes");

describe("rule fit-fails-sometimes", () => {
  it("passes when the worst case meets the requirement", () => {
    expect(run(pocket(0.2, 0.2, { min: 0, label: "x" }))).toEqual([]);
  });
  it("warning when worst case fails but RSS passes (0.5 ± 0.6; RSS ± 0.42; need ≥ 0)", () => {
    const f = run(pocket(0.3, 0.3, { min: 0, label: "들어가야 해요" }));
    expect(f).toHaveLength(1);
    expect(f[0]!.severity).toBe("warning");
    expect(f[0]!.message).toMatch(/^대부분은 괜찮지만, 가끔 틈이 모자라요\. (?:1만 |\d+)개를 만들면 약 \d+개는 ‘들어가야 해요’를 못 지켜요\.$/);
    expect(run(pocket(0.3, 0.3, { min: 0, label: "x", labelEn: "must fit" }), "en")[0]!.message).toMatch(/^Most builds are fine, but sometimes the gap is too small\. About \d+ of every [\d,]+ builds will not meet "must fit"\.$/);
  });
  it("info for a 'should' requirement", () => {
    expect(run(pocket(0.3, 0.3, { min: 0, label: "x", kind: "should" }))[0]!.severity).toBe("info");
  });
  it("evidence carries worst case, RSS, MRSS and the Monte Carlo fraction", () => {
    const e = run(pocket(0.3, 0.3, { min: 0, label: "x" }), "en")[0]!.evidence;
    expect(e).toMatch(/worst case −0\.10 to 1\.10 mm/);
    expect(e).toMatch(/"board in pocket"/);
    expect(e).toMatch(/RSS 3σ/);
    expect(e).toMatch(/Monte Carlo 20000 runs \(seed 1\)/);
  });
});
