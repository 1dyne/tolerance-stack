import { describe, expect, it } from "vitest";
import raw from "../examples/load-cell-scale.json";
import { checkTolerances } from "../src/index.js";
import type { ToleranceInput } from "../src/types.js";

const needsOf = (input: ToleranceInput) => [...new Set(checkTolerances(input).skipped.flatMap((s) => s.needs ?? []))].sort();

describe("skipped[].needs: what to ask the person for", () => {
  it("names the missing contributor field", () => {
    expect(needsOf({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 1, direction: 1 }], requirement: { min: 0, label: "x" } }] })).toEqual(["s.a.tolerance"]);
    expect(needsOf({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: Number.NaN, tolerance: 0.1, direction: 1 }] }] })).toEqual(["s.a.nominal"]);
    expect(needsOf({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 1, preset: "nope", direction: 1 }] }] })).toEqual(["s.a.tolerance"]);
    expect(needsOf({ stacks: [{ id: "s", contributors: [{ kind: "thermal", id: "t", material: "x", lengthMm: 1, deltaTMinK: 0, deltaTMaxK: 1, direction: 1 }] }] })).toEqual(["s.t.thermal"]);
  });
  it("names stack-level gaps: no stacks, no contributors, no requirement", () => {
    expect(needsOf({ stacks: [] })).toEqual(["stacks"]);
    expect(needsOf({ stacks: [{ id: "s", contributors: [] }] })).toEqual(["s.contributors"]);
    expect(needsOf({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 1, tolerance: 0.1, direction: 1 }] }] })).toEqual(["s.requirement"]);
  });
  it("every skipped entry carries needs (load-cell scale: USB plug length)", () => {
    const r = checkTolerances(raw as unknown as ToleranceInput);
    expect(r.skipped.length).toBeGreaterThan(0);
    for (const s of r.skipped) expect(s.needs!.length).toBeGreaterThan(0);
    expect(r.skipped[0]!.needs).toEqual(["usb-plug-reach.plug-length.nominal"]);
  });
});
