// Property tests on random stacks generated with the library's own seeded PRNG (reproducible).
import { describe, expect, it } from "vitest";
import { createRng } from "../src/methods/prng.js";
import { worstCase, rss, mrss, monteCarlo, nominalGap, meanGap } from "../src/methods/analyze.js";
import { rc } from "./util.js";
import type { Contributor, Distribution } from "../src/types.js";

const DISTS: Distribution[] = [{ kind: "normal" }, { kind: "normal", cpk: 1.33 }, { kind: "uniform" }, { kind: "triangular" }];

function randomStack(seed: number): Contributor[] {
  const r = createRng(seed);
  const n = 1 + Math.floor(r.next() * 10);
  return Array.from({ length: n }, (_, i) => ({
    id: `c${i}`, nominal: Math.round((r.next() * 100 - 20) * 100) / 100,
    tolerance: { plus: Math.round(r.next() * 50) / 100, minus: Math.round(r.next() * 50) / 100 },
    direction: r.next() < 0.5 ? 1 : -1, sensitivity: r.next() < 0.3 ? Math.round(r.next() * 200) / 100 : 1,
    distribution: DISTS[Math.floor(r.next() * DISTS.length)]!
  }));
}

describe("properties (200 random stacks each)", () => {
  it("worst case always encloses RSS, MRSS, and the Monte Carlo extremes of bounded inputs", () => {
    for (let s = 1; s <= 200; s++) {
      const cs = rc(randomStack(s));
      // without the cap, the textbook RSS (all normal, Cpk = 1) is inside the worst case by construction
      const textbook = rc(randomStack(s).map((c) => ({ ...c, distribution: { kind: "normal" as const } })));
      const tw = worstCase(textbook), tr = rss(textbook);
      expect(tr.max - tr.min).toBeLessThanOrEqual(tw.max - tw.min + 1e-9);
      const w = worstCase(cs), r = rss(cs), m = mrss(cs);
      expect(r.min).toBeGreaterThanOrEqual(w.min - 1e-9);
      expect(r.max).toBeLessThanOrEqual(w.max + 1e-9);
      expect(m.min).toBeGreaterThanOrEqual(w.min - 1e-9);
      expect(m.max).toBeLessThanOrEqual(w.max + 1e-9);
      const bounded = rc(randomStack(s).map((c) => ({ ...c, distribution: { kind: "uniform" as const } })));
      const mc = monteCarlo(bounded, null, 500, s), wb = worstCase(bounded);
      expect(mc.min).toBeGreaterThanOrEqual(wb.min - 1e-9);
      expect(mc.max).toBeLessThanOrEqual(wb.max + 1e-9);
    }
  });
  it("reversing every direction flips the sign of every result", () => {
    for (let s = 1; s <= 200; s++) {
      const a = rc(randomStack(s));
      const b = rc(randomStack(s).map((c) => ({ ...c, direction: (c.direction === 1 ? -1 : 1) as 1 | -1 })));
      expect(nominalGap(b)).toBeCloseTo(-nominalGap(a), 9);
      expect(meanGap(b)).toBeCloseTo(-meanGap(a), 9);
      const wa = worstCase(a), wb = worstCase(b);
      expect(wb.min).toBeCloseTo(-wa.max, 9); expect(wb.max).toBeCloseTo(-wa.min, 9);
      const ra = rss(a), rb = rss(b);
      expect(rb.min).toBeCloseTo(-ra.max, 9); expect(rb.max).toBeCloseTo(-ra.min, 9);
      expect(monteCarlo(b, null, 300, s).mean).toBeCloseTo(-monteCarlo(a, null, 300, s).mean, 9);
    }
  });
  it("zero tolerances give the nominal gap from every method", () => {
    for (let s = 1; s <= 200; s++) {
      const cs = rc(randomStack(s).map((c) => ({ ...c, tolerance: 0 })));
      const g = nominalGap(cs);
      expect(worstCase(cs)).toEqual({ min: g, max: g });
      const r = rss(cs); expect(r.min).toBe(g); expect(r.max).toBe(g);
      const m = mrss(cs); expect(m.min).toBe(g); expect(m.max).toBe(g);
      const mc = monteCarlo(cs, null, 50, s);
      expect(mc.min).toBeCloseTo(g, 9); expect(mc.max).toBeCloseTo(g, 9); expect(mc.std).toBeCloseTo(0, 9);
    }
  });
});
