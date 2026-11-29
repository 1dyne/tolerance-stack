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
    expect(f[0]!.message).toContain("대부분은 맞지만, 일부는 맞지 않아요");
    expect(run(pocket(0.3, 0.3, { min: 0, label: "x", labelEn: "must fit" }), "en")[0]!.message).toContain("most builds fit, some will not");
  });
  it("info for a 'should' requirement", () => {
    expect(run(pocket(0.3, 0.3, { min: 0, label: "x", kind: "should" }))[0]!.severity).toBe("info");
  });
  it("evidence carries worst case, RSS, MRSS and the Monte Carlo fraction", () => {
    const e = run(pocket(0.3, 0.3, { min: 0, label: "x" }), "en")[0]!.evidence;
    expect(e).toMatch(/worst case −0\.10 to 1\.10 mm/);
    expect(e).toMatch(/RSS 3σ/);
    expect(e).toMatch(/Monte Carlo 20000 runs \(seed 1\)/);
  });
});
