import { describe, expect, it } from "vitest";
import { monteCarlo } from "../src/methods/analyze.js";
import { rc, d } from "./util.js";

describe("Monte Carlo", () => {
  const cs = rc([d("pocket", 24.5, 0.3, 0.3, 1), d("board", 24, 0.2, 0.2, -1)]);
  it("is deterministic for a seed", () => {
    expect(monteCarlo(cs, { min: 0.2, label: "x" }, 5000, 9)).toEqual(monteCarlo(cs, { min: 0.2, label: "x" }, 5000, 9));
  });
  it("mean and sd converge to the analytic values", () => {
    const r = monteCarlo(cs, null, 100000, 3);
    expect(r.mean).toBeCloseTo(0.5, 2);
    expect(r.std).toBeCloseTo(Math.sqrt(0.13) / 3, 2);
    expect(r.outOfSpec).toBeNull();
  });
  it("out-of-spec fraction matches the normal tail: P(gap < 0.2) = Φ(−0.3/0.1202) ≈ 0.63 %", () => {
    const r = monteCarlo(cs, { min: 0.2, label: "x" }, 200000, 5);
    expect(r.outOfSpec!).toBeGreaterThan(0.0063 - 4 * r.outOfSpecStdError!);
    expect(r.outOfSpec!).toBeLessThan(0.0063 + 4 * r.outOfSpecStdError!);
    expect(r.aboveMax).toBe(0);
  });
  it("uniform contributors never leave their band", () => {
    const u = rc([{ id: "u", nominal: 0, tolerance: 0.5, direction: 1, distribution: { kind: "uniform" } }]);
    const r = monteCarlo(u, null, 20000, 1);
    expect(r.min).toBeGreaterThanOrEqual(-0.5);
    expect(r.max).toBeLessThanOrEqual(0.5);
  });
});
