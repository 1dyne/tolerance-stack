import { describe, expect, it } from "vitest";
import { worstCase, nominalGap, meanGap } from "../src/methods/analyze.js";
import { rc, d } from "./util.js";

// Hand calculation (README "Worked by hand"): pocket 24.5 ±0.3, board 24.0 ±0.2.
// gap = 24.5 − 24.0 = 0.5; worst case = 0.5 ± (0.3 + 0.2) = 0.0 … 1.0
describe("worst case", () => {
  it("matches the README hand calculation", () => {
    const cs = rc([d("pocket", 24.5, 0.3, 0.3, 1), d("board", 24, 0.2, 0.2, -1)]);
    expect(nominalGap(cs)).toBe(0.5);
    expect(worstCase(cs)).toEqual({ min: 0, max: 1 });
  });
  it("handles asymmetric tolerances (band centre differs from nominal)", () => {
    // hole 10 +0.2/−0, shaft 10 +0/−0.1 → gap 0; band centres 10.1 and 9.95 → mean 0.15; spread ±(0.1+0.05)
    const cs = rc([d("hole", 10, 0.2, 0, 1), d("shaft", 10, 0, 0.1, -1)]);
    expect(nominalGap(cs)).toBe(0);
    expect(meanGap(cs)).toBeCloseTo(0.15, 12);
    const w = worstCase(cs);
    expect(w.min).toBeCloseTo(0, 12);
    expect(w.max).toBeCloseTo(0.3, 12);
  });
  it("applies sensitivity factors", () => {
    // half of a 6 ±0.3 opening (sensitivity 0.5) → contributes ±0.15
    const cs = rc([{ id: "open", nominal: 6, tolerance: 0.3, direction: 1, sensitivity: 0.5 }]);
    expect(worstCase(cs)).toEqual({ min: 2.85, max: 3.15 });
  });
});
