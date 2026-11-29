import { describe, expect, it } from "vitest";
import { checkTolerances } from "../src/index.js";

describe("messages show labels, not internal ids", () => {
  const stack = {
    id: "stk-7f3a", name: "보드 자리", contributors: [
      { id: "c-001", name: "자리 폭", nominal: 24.5, preset: "fdm-desktop", direction: 1 as const },
      { id: "c-002", label: "보드 폭", nominal: 24, tolerance: 0.3, direction: -1 as const }
    ],
    requirement: { min: 0, max: 0.6, label: "보드가 들어가야 해요", labelEn: "board must fit" }
  };
  it.each(["ko", "en"] as const)("%s: no id in message, evidence or fix", (locale) => {
    const r = checkTolerances({ stacks: [stack] }, { locale });
    expect(r.findings.length).toBeGreaterThan(2);
    for (const f of r.findings) for (const text of [f.message, f.evidence, f.fix ?? ""]) {
      expect(text).not.toMatch(/stk-7f3a|c-001|c-002|fdm-desktop/);
    }
    // ids stay in `affected` for machines
    expect(r.findings[0]!.affected[0]).toBe("stk-7f3a");
  });
});
