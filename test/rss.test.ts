import { describe, expect, it } from "vitest";
import { rss, gapStdDev } from "../src/methods/analyze.js";
import { rc, d } from "./util.js";

describe("RSS (statistical)", () => {
  it("matches the README hand calculation: √(0.3² + 0.2²) = 0.3606", () => {
    const cs = rc([d("pocket", 24.5, 0.3, 0.3, 1), d("board", 24, 0.2, 0.2, -1)]);
    const r = rss(cs);
    expect(r.max - 0.5).toBeCloseTo(Math.sqrt(0.13), 9);
    expect(r.stdDev).toBeCloseTo(Math.sqrt(0.13) / 3, 9);
    expect(r.sigma).toBe(3);
  });
  it("scales with the stated sigma (9 × ±0.3: σ = 0.3, 4.5σ = 1.35)", () => {
    const cs = rc(Array.from({ length: 9 }, (_, i) => d(`p${i}`, 1, 0.3, 0.3, 1)));
    expect(rss(cs, 4.5).max - 9).toBeCloseTo(1.35, 9);
  });
  it("is capped at the worst case (one uniform part: 3σ = 1.73·h would exceed the band)", () => {
    const cs = rc([{ id: "u", nominal: 0, tolerance: 1, direction: 1, distribution: { kind: "uniform" } }]);
    expect(rss(cs)).toMatchObject({ min: -1, max: 1 });
  });
  it("uses the distribution: uniform σ = h/√3, triangular σ = h/√6, normal σ = h/(3·Cpk)", () => {
    expect(gapStdDev(rc([{ id: "u", nominal: 0, tolerance: 1, direction: 1, distribution: { kind: "uniform" } }]))).toBeCloseTo(1 / Math.sqrt(3), 12);
    expect(gapStdDev(rc([{ id: "t", nominal: 0, tolerance: 1, direction: 1, distribution: { kind: "triangular" } }]))).toBeCloseTo(1 / Math.sqrt(6), 12);
    expect(gapStdDev(rc([{ id: "n", nominal: 0, tolerance: 1, direction: 1, distribution: { kind: "normal", cpk: 1.33 } }]))).toBeCloseTo(1 / (3 * 1.33), 12);
  });
});
