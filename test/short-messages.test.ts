// Fit messages are read on a phone by people with no engineering background:
// at most two short sentences, everyday words, numbers and method names only in `evidence`.
import { describe, expect, it } from "vitest";
import raw from "../examples/load-cell-scale.json";
import { checkTolerances } from "../src/index.js";
import type { ToleranceInput } from "../src/types.js";
import { pocket } from "./fixtures/stacks.js";

const inputs: ToleranceInput[] = [
  raw as unknown as ToleranceInput,
  { stacks: [pocket(0.5, 0.3, { min: 0, label: "들어가야 해요", labelEn: "must fit" }), pocket(0.3, 0.3, { min: 0, max: 0.9, label: "들어가야 해요" }), pocket(0.1, 0.1, { min: 0.6, label: "들어가야 해요" })] }
];
const FIT = new Set(["nominal-fails", "fit-fails", "fit-fails-sometimes"]);
const sentences = (t: string) => t.split(/(?<=[.!?])\s+/).filter(Boolean);

describe("short fit messages", () => {
  for (const locale of ["ko", "en"] as const) it(`${locale}: ≤ 2 sentences, no method names, numbers in evidence; fix ≤ 2 sentences`, () => {
    let n = 0;
    for (const input of inputs) for (const f of checkTolerances(input, { locale }).findings) {
      if (!FIT.has(f.ruleId)) continue;
      n++;
      expect(sentences(f.message).length).toBeLessThanOrEqual(2);
      expect(f.message).not.toMatch(/RSS|σ|통계|최악|Monte|statistic|worst case|\d+\.\d+\s?mm/);
      expect(f.message).not.toMatch(/「|」/);
      expect(f.evidence).toMatch(/RSS/);
      if (f.fix) expect(sentences(f.fix).length).toBeLessThanOrEqual(2);
    }
    expect(n).toBeGreaterThanOrEqual(6);
  });
  it("the requirement's own failText is used as the first sentence", () => {
    const s = pocket(0.5, 0.3, { min: 0, label: "들어가야 해요", failText: "보드가 끼어요", failTextEn: "the board jams" });
    expect(checkTolerances({ stacks: [s] }).findings[0]!.message).toMatch(/^보드가 끼어요\. \d+개를 만들면 약 \d+개가 그래요\.$/);
    expect(checkTolerances({ stacks: [s] }, { locale: "en" }).findings[0]!.message).toMatch(/^The board jams\. That happens in about \d+ of every [\d,]+ builds\.$/);
  });
  it("hand-placed parts get the locating feature as the first fix", () => {
    const s = pocket(0.5, 0.3, { min: 0, label: "x" });
    s.contributors[0] = { ...s.contributors[0]!, adjustable: true } as never;
    expect(checkTolerances({ stacks: [s] }).findings[0]!.fix).toMatch(/^테이프로 붙이는 대신/);
  });
});
