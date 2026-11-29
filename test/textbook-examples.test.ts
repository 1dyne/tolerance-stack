// Verification against published worked examples.
//
// PROVENANCE (read this): the books themselves could not be opened from the build environment
// (network limited to package registries). Each example below was read from an open-source
// project that restates the textbook example with its numbers; the URL actually opened is
// given per example, and test/fixtures/textbook-sources.json keeps the extracted data and quotes.
// So these are textbook examples *as restated by those projects*, not quotes from the books.

import { describe, expect, it } from "vitest";
import { worstCase, rss, mrss, monteCarlo, nominalGap, meanGap, drakeFactor, contributions } from "../src/methods/analyze.js";
import { rc, d } from "./util.js";

const halfWidth = (r: { min: number; max: number }) => (r.max - r.min) / 2;

describe("Fischer, Mechanical Tolerance Stackup and Analysis, 2nd ed. (2011), Figs 8.9–8.14", () => {
  // Opened: https://raw.githubusercontent.com/Foadsf/Katydid/HEAD/docs/tutorial-stackup.adoc
  //         https://raw.githubusercontent.com/Foadsf/Katydid/HEAD/tests/test_tolerance.py
  const cs = rc([d("a", 56.5, 1.5, 1.5, 1), d("b", 11, 1, 1, -1), d("c", 17.5, 0.5, 0.5, -1), d("e", 16.5, 0.5, 0.5, -1)]);
  it("nominal 11.5, worst case ±3.5 (8.0 … 15.0)", () => {
    expect(nominalGap(cs)).toBe(11.5);
    expect(worstCase(cs)).toEqual({ min: 8, max: 15 });
  });
  it("RSS ±1.9365 (book prints ±1.94), adjusted RSS 1.5× = ±2.9047 (book ±2.91 from the rounded RSS)", () => {
    expect(halfWidth(rss(cs))).toBeCloseTo(1.9365, 4);
    expect(halfWidth(mrss(cs, 3, 1.5))).toBeCloseTo(2.9047, 4);
  });
  it("Monte Carlo with tol = 3σ normal: about 2 % outside a 10 … 13 spec (project's own MC)", () => {
    const r = monteCarlo(cs, { min: 10, max: 13, label: "spec" }, 100000, 1);
    // analytic: 2·Φ(−1.5/0.6455) = 2.01 %
    expect(r.outOfSpec!).toBeGreaterThan(0.018);
    expect(r.outOfSpec!).toBeLessThan(0.022);
  });
});

describe("Fischer, 2nd ed., Example 7.1 / 8.1 (groove width of a pin)", () => {
  // Opened: https://raw.githubusercontent.com/Foadsf/freecad-nxstyle/HEAD/docs/modules/ROOT/pages/tutorials/s.adoc
  //         https://raw.githubusercontent.com/Foadsf/freecad-nxstyle/HEAD/tests/test_stackup.py
  const cs = rc([d("a", 45, 0.5, 0.5, 1), d("b", 30, 0.2, 0.2, -1), d("c", 13.2, 0.5, 0.5, -1)]);
  it("nominal 1.8, worst case 0.6 … 3.0, RSS ±0.7348 (book ±0.74), adjusted ±1.1023 (book ±1.1)", () => {
    expect(nominalGap(cs)).toBeCloseTo(1.8, 12);
    const w = worstCase(cs);
    expect(w.min).toBeCloseTo(0.6, 9); expect(w.max).toBeCloseTo(3.0, 9);
    expect(halfWidth(rss(cs))).toBeCloseTo(0.7348, 4);
    const m = mrss(cs, 3, 1.5);
    expect(m.min).toBeCloseTo(0.6977, 4); expect(m.max).toBeCloseTo(2.9023, 4);
  });
});

describe("Fischer, 2nd ed., Fig 14.11 / Fig 8.15 (13-line ground plate)", () => {
  // Opened: https://raw.githubusercontent.com/Foadsf/freecad-nxstyle/HEAD/tests/test_stackup.py
  //         https://raw.githubusercontent.com/Foadsf/Katydid/HEAD/tests/test_tolerance.py
  const tols = [0.5, 0.29, 0, 0.2, 0, 0, 0.665, 0.225, 0.1, 0, 0, 0.5, 0.15];
  const cs = rc(tols.map((t, i) => ({ id: `line${i + 1}`, nominal: i === 2 ? 8.5 : i === 10 ? 6.0 : 0, tolerance: t, direction: i === 10 ? -1 : 1 })));
  it("mean 2.5, worst case ±2.63 (−0.13 … 5.13), RSS ±1.0721, adjusted ±1.6082", () => {
    expect(nominalGap(cs)).toBeCloseTo(2.5, 12);
    const w = worstCase(cs);
    expect(w.min).toBeCloseTo(-0.13, 9); expect(w.max).toBeCloseTo(5.13, 9);
    expect(halfWidth(rss(cs))).toBeCloseTo(1.0721, 4);
    expect(halfWidth(mrss(cs, 3, 1.5))).toBeCloseTo(1.6082, 4);
  });
  it("worst-case percent contributions 19, 11, 0, 8, 0, 0, 25, 9, 4, 0, 0, 19, 6", () => {
    const byId = new Map(contributions(cs).map((c) => [c.id, Math.round(c.worstCaseShare * 100)]));
    expect(tols.map((_, i) => byId.get(`line${i + 1}`))).toEqual([19, 11, 0, 8, 0, 0, 25, 9, 4, 0, 0, 19, 6]);
  });
});

describe("Drake (ed.), Dimensioning and Tolerancing Handbook, McGraw-Hill 1999, ch. 9 (motor assembly, inch)", () => {
  // Opened: https://raw.githubusercontent.com/phcreery/dimstack/HEAD/tests/test_McGrawHill.py
  //         (same file in the dimstack 0.9.0 sdist on files.pythonhosted.org)
  const cs = rc([
    d("A", 0.375, 0, 0.031, -1), d("B", 0.032, 0.002, 0.002, 1), d("C", 0.06, 0.003, 0.003, 1),
    d("D", 0.438, 0, 0.015, 1), d("E", 0.12, 0.005, 0.005, 1), d("F", 1.5, 0.01, 0.004, 1),
    d("G", 0.12, 0.005, 0.005, 1), d("H", 0.438, 0, 0.015, 1), d("I", 0.45, 0.007, 0.007, 1),
    d("J", 3.019, 0.012, 0, -1), d("K", 0.3, 0.03, 0.03, 1)
  ]);
  it("nominal 0.064, mean 0.0615, worst case ±0.0955 (−0.034 … 0.157)", () => {
    expect(nominalGap(cs)).toBeCloseTo(0.064, 9);
    expect(meanGap(cs)).toBeCloseTo(0.0615, 9);
    const w = worstCase(cs);
    expect(w.min).toBeCloseTo(-0.034, 6); expect(w.max).toBeCloseTo(0.157, 6);
  });
  it("RSS ±0.03808 (0.02342 … 0.09958)", () => {
    const r = rss(cs);
    expect(halfWidth(r)).toBeCloseTo(0.03808, 5);
    expect(r.min).toBeCloseTo(0.02342, 5); expect(r.max).toBeCloseTo(0.09958, 5);
  });
  it("modified RSS with Drake's factor: Cf = 1.3252, ±0.05047 (0.011 … 0.112)", () => {
    // The source evaluates Cf with T_wc and T_rss rounded to 0.0955 and 0.0381, giving 1.3252;
    // unrounded inputs give 1.32551. Check both.
    expect(0.5 * (0.0955 - 0.0381) / (0.0381 * (Math.sqrt(11) - 1)) + 1).toBeCloseTo(1.3252, 4);
    expect(drakeFactor(cs)).toBeCloseTo(1.3255, 4);
    const m = mrss(cs, 3, "drake");
    expect(halfWidth(m)).toBeCloseTo(0.05047, 4);
    expect(m.min).toBeCloseTo(0.011, 3); expect(m.max).toBeCloseTo(0.112, 3);
  });
});

describe("MITCalc Tolerance Analysis 1D demonstration example", () => {
  // Opened: dimstack 0.9.0 sdist, tests/test_mitcalc.py, on files.pythonhosted.org
  // (the MITCalc help page itself was not opened)
  const cs = rc([
    d("a", 208, 0.036, 0.036, 1), d("b", 1.75, 0, 0.06, -1), d("c", 23, 0, 0.12, -1), d("d", 20, 0.026, 0.026, 1),
    d("e", 200, 0.145, 0.145, -1), d("f", 20, 0.026, 0.026, 1), d("g", 23, 0, 0.12, -1)
  ]);
  it("nominal 0.25, mean 0.4, worst case ±0.383 (0.017 … 0.783), RSS ±0.17825", () => {
    expect(nominalGap(cs)).toBeCloseTo(0.25, 9);
    expect(meanGap(cs)).toBeCloseTo(0.4, 9);
    const w = worstCase(cs);
    expect(w.min).toBeCloseTo(0.017, 9); expect(w.max).toBeCloseTo(0.783, 9);
    expect(halfWidth(rss(cs))).toBeCloseTo(0.17825, 5);
  });
});

describe("newconceptzdesign 'My first stackup' tutorial", () => {
  // Opened: dimstack 0.9.0 sdist, tests/test_newconceptzdesigns.py (tutorial page not opened)
  const cs = rc([d("a", 0.319, 0.005, 0.005, -1), d("b", 10.486, 0.01, 0.01, 1), d("c", 0.319, 0.005, 0.005, -1)]);
  it("gap 9.848, worst case ±0.020, RSS ±0.0122", () => {
    expect(nominalGap(cs)).toBeCloseTo(9.848, 9);
    expect(halfWidth(worstCase(cs))).toBeCloseTo(0.02, 9);
    expect(halfWidth(rss(cs))).toBeCloseTo(0.0122, 4);
  });
});
