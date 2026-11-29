import { describe, expect, it } from "vitest";
import { createRng } from "../src/methods/prng.js";

describe("seeded PRNG (xoshiro128**)", () => {
  it("is reproducible for the same seed and differs between seeds", () => {
    const a = createRng(42), b = createRng(42), c = createRng(43);
    const sa = Array.from({ length: 5 }, () => a.next());
    const sb = Array.from({ length: 5 }, () => b.next());
    const sc = Array.from({ length: 5 }, () => c.next());
    expect(sa).toEqual(sb);
    expect(sa).not.toEqual(sc);
  });
  it("gives uniform values in [0,1) with mean ≈ 0.5 and variance ≈ 1/12", () => {
    const r = createRng(7); let s = 0, s2 = 0; const n = 200000;
    for (let i = 0; i < n; i++) { const x = r.next(); expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(1); s += x; s2 += x * x; }
    expect(s / n).toBeCloseTo(0.5, 2);
    expect(s2 / n - (s / n) ** 2).toBeCloseTo(1 / 12, 3);
  });
  it("gives standard normal values (mean ≈ 0, sd ≈ 1, ~0.27 % beyond 3σ)", () => {
    const r = createRng(11); let s = 0, s2 = 0, out = 0; const n = 200000;
    for (let i = 0; i < n; i++) { const z = r.normal(); s += z; s2 += z * z; if (Math.abs(z) > 3) out++; }
    expect(s / n).toBeCloseTo(0, 2);
    expect(Math.sqrt(s2 / n)).toBeCloseTo(1, 2);
    expect(out / n).toBeGreaterThan(0.0018);
    expect(out / n).toBeLessThan(0.0036);
  });
  it("first values are pinned so a change of algorithm is noticed", () => {
    const r = createRng(1);
    const first = [r.next(), r.next(), r.next()].map((x) => Math.round(x * 1e9));
    expect(first).toMatchSnapshot();
  });
});
