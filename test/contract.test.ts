import { describe, expect, it } from "vitest";
import { checkTolerances, check, RULES } from "../src/index.js";
import { pocket } from "./fixtures/stacks.js";

describe("CONTRACT.md result shape", () => {
  const input = { stacks: [pocket(0.5, 0.3, { min: 0, label: "x" }), pocket(0.3, 0.3, { min: 0, label: "y" })] };
  it("summary counts findings; result is JSON-serialisable; same input → same output", () => {
    const r = checkTolerances(input);
    expect(r.summary.blocked + r.summary.warning + r.summary.info).toBe(r.findings.length);
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
    expect(checkTolerances(input)).toEqual(r);
    expect(check).toBe(checkTolerances);
  });
  it("findings use only documented rule ids, kebab-case, blocked first", () => {
    const ids = new Set(RULES.map((r) => r.id));
    const r = checkTolerances(input);
    const order = { blocked: 0, warning: 1, info: 2 };
    r.findings.forEach((f, i) => {
      expect(ids.has(f.ruleId)).toBe(true);
      expect(f.ruleId).toMatch(/^[a-z]+(-[a-z]+)*$/);
      if (i > 0) expect(order[f.severity]).toBeGreaterThanOrEqual(order[r.findings[i - 1]!.severity]);
    });
  });
  it("every rule has a source or is flagged as an assumption", () => {
    for (const r of RULES) expect(r.source !== null || r.assumption).toBe(true);
    expect(RULES.map((r) => r.id).sort()).toEqual(["assumed-tolerance", "fit-fails", "fit-fails-sometimes", "nominal-fails", "suggested-fix", "top-contributor"]);
    // the arithmetic-only rule is not an assumption; the statistical thresholds are
    expect(RULES.find((r) => r.id === "nominal-fails")!.assumption).toBe(false);
    expect(RULES.find((r) => r.id === "fit-fails")!.assumption).toBe(true);
  });
  it("disable removes a rule", () => {
    const r = checkTolerances(input, { disable: ["fit-fails", "top-contributor"] });
    expect(r.findings.some((f) => f.ruleId === "fit-fails" || f.ruleId === "top-contributor")).toBe(false);
  });
});
