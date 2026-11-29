import { describe, expect, it } from "vitest";
import { MESSAGES, checkTolerances } from "../src/index.js";
import { pocket } from "./fixtures/stacks.js";

describe("messages", () => {
  it("both locales define the same keys and explain worst case / statistical in one sentence", () => {
    expect(Object.keys(MESSAGES.ko).sort()).toEqual(Object.keys(MESSAGES.en).sort());
    for (const m of [MESSAGES.ko, MESSAGES.en]) for (const s of Object.values(m.glossary)) expect(s.split(/(?<=[.요])\s/).length).toBe(1);
  });
  it("Korean is the default locale and uses 해요체", () => {
    const r = checkTolerances({ stacks: [pocket(0.3, 0.3, { min: 0, label: "들어가야 해요" })] });
    for (const f of r.findings) expect(f.message).toMatch(/요[.)]?$|요\.\s|요$/);
    expect(r.findings.some((f) => /[가-힣]/.test(f.message))).toBe(true);
  });
  it("English messages contain no Hangul when English labels are given", () => {
    const s = pocket(0.3, 0.3, { min: 0, label: "들어가야 해요", labelEn: "must fit" });
    s.contributors = s.contributors.map((c) => ({ ...c, label: c.id }));
    const r = checkTolerances({ stacks: [s] }, { locale: "en" });
    for (const f of r.findings) expect(f.message).not.toMatch(/[가-힣]/);
  });
});
