import { describe, expect, it } from "vitest";
import { mrss, rss, worstCase, drakeFactor } from "../src/methods/analyze.js";
import { rc, d } from "./util.js";

describe("modified RSS", () => {
  it("is 1.5 × RSS by default (README hand calculation: 1.5 × 0.3606 = 0.5408, capped at worst case 0.5)", () => {
    const cs = rc([d("pocket", 24.5, 0.3, 0.3, 1), d("board", 24, 0.2, 0.2, -1)]);
    const m = mrss(cs);
    expect(m.factor).toBe(1.5);
    // 0.5408 > worst case 0.5, so it is capped at the worst case
    expect(m).toMatchObject({ min: 0, max: 1 });
  });
  it("is Cf × RSS when that is inside the worst case", () => {
    const cs = rc(Array.from({ length: 9 }, (_, i) => d(`p${i}`, 1, 0.1, 0.1, 1)));
    const r = rss(cs), m = mrss(cs, 3, 1.5), w = worstCase(cs);
    expect((m.max - m.min) / 2).toBeCloseTo(1.5 * (r.max - r.min) / 2, 9);
    expect(m.max).toBeLessThan(w.max);
  });
  it("supports Drake's variable factor; equal tolerances n=4: Cf = 0.5·(4t−2t)/(2t·1)+1 = 1.5", () => {
    const cs = rc(Array.from({ length: 4 }, (_, i) => d(`p${i}`, 1, 0.1, 0.1, 1)));
    expect(drakeFactor(cs)).toBeCloseTo(1.5, 12);
    expect(mrss(cs, 3, "drake").method).toBe("drake");
  });
});
