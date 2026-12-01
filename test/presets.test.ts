import { describe, expect, it } from "vitest";
import { PRESETS, presetTolerance, findPreset, THERMAL_MATERIALS } from "../src/presets.js";

describe("presets", () => {
  it("every preset has a source, or is flagged as an assumption naming what to check", () => {
    for (const p of [...PRESETS, ...THERMAL_MATERIALS]) {
      expect(p.source !== null || p.assumption).toBe(true);
      expect(p.checkSource.length).toBeGreaterThan(10);
      if (!p.assumption) expect(p.source).toMatch(/^https?:\/\//);
    }
  });
  it("ids are unique", () => {
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it("band presets pick the size band (ISO 2768-m: 25 mm → ±0.2, 50 mm → ±0.3)", () => {
    const p = findPreset("iso2768-m")!;
    expect(presetTolerance(p, 25)).toEqual({ plus: 0.2, minus: 0.2 });
    expect(presetTolerance(p, 50)).toEqual({ plus: 0.3, minus: 0.3 });
    expect(presetTolerance(p, 500)).toBeNull();
  });
  it("percentage presets use the floor (FDM service: 40 mm → ±0.5, 200 mm → ±1.0)", () => {
    const p = findPreset("fdm-service")!;
    expect(presetTolerance(p, 40)).toEqual({ plus: 0.5, minus: 0.5 });
    expect(presetTolerance(p, 200)).toEqual({ plus: 1, minus: 1 });
  });
  it("percentage-per-band presets pick the band, then apply its floor", () => {
    const p = { id: "x", title: "x", titleKo: "x", distribution: { kind: "normal" as const }, source: null, assumption: true, checkSource: "synthetic test preset",
      percentBands: [{ upToMm: 30, percent: 0.5, minMm: 0.08 }, { upToMm: 80, percent: 0.2, minMm: 0.08 }] };
    expect(presetTolerance(p, 10)).toEqual({ plus: 0.08, minus: 0.08 });
    expect(presetTolerance(p, 30)!.plus).toBeCloseTo(0.15, 12);
    expect(presetTolerance(p, 50)!.plus).toBeCloseTo(0.1, 12);
    expect(presetTolerance(p, 81)).toBeNull();
  });
  it("resin-desktop follows the Formlabs bands (10 mm → ±0.08 floor, 30 mm → ±0.15, 80 mm → ±0.16, 150 mm → ±0.45)", () => {
    const p = findPreset("resin-desktop")!;
    expect(presetTolerance(p, 10)!.plus).toBeCloseTo(0.08, 12);
    expect(presetTolerance(p, 30)!.plus).toBeCloseTo(0.15, 12);
    expect(presetTolerance(p, 80)!.plus).toBeCloseTo(0.16, 12);
    expect(presetTolerance(p, 150)!.plus).toBeCloseTo(0.45, 12);
    expect(presetTolerance(p, 151)).toBeNull();
  });
  it("one-sided presets keep their sign (H13 hole: +0.18/−0 at 3.4 mm)", () => {
    expect(presetTolerance(findPreset("it13")!, 3.4)).toEqual({ plus: 0.18, minus: 0 });
  });
});
