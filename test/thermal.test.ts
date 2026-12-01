import { describe, expect, it } from "vitest";
import { resolveContributor } from "../src/resolve.js";
import { thermal } from "../src/helpers.js";
import type { ResolvedContributor } from "../src/types.js";

describe("thermal contributor", () => {
  it("ΔL = α·L·ΔT, spread uniformly between ΔT min and max (aluminium 100 mm, 0…+20 K → 0 … 0.046 mm)", () => {
    const r = resolveContributor(thermal({ id: "t", material: "aluminium", lengthMm: 100, deltaTMinK: 0, deltaTMaxK: 20, direction: 1 })) as ResolvedContributor;
    expect(r.nominal).toBeCloseTo(0.023, 12);
    expect(r.plus).toBeCloseTo(0.023, 12);
    expect(r.distribution).toEqual({ kind: "uniform" });
    expect(r.assumption).toBe(false); // sourced (Hubs 6061-T6 page, 22.7–23.9 ×10⁻⁶/°C)
    expect(r.basis).toBe("thermal:aluminium");
  });
  it("a material still flagged as an assumption carries the flag (PETG)", () => {
    const r = resolveContributor(thermal({ id: "t", material: "PETG", lengthMm: 10, deltaTMinK: 0, deltaTMaxK: 10, direction: 1 })) as ResolvedContributor;
    expect(r.assumption).toBe(true);
  });
  it("accepts alphaPerK directly and negative temperature changes", () => {
    const r = resolveContributor({ kind: "thermal", id: "t", alphaPerK: 1e-4, lengthMm: 10, deltaTMinK: -10, deltaTMaxK: 0, direction: -1 }) as ResolvedContributor;
    expect(r.nominal).toBeCloseTo(-0.005, 12);
    expect(r.assumption).toBe(false);
  });
  it("an unknown material is a reason to skip, not a guess", () => {
    expect(resolveContributor({ kind: "thermal", id: "t", material: "unobtainium", lengthMm: 10, deltaTMinK: 0, deltaTMaxK: 1, direction: 1 })).toMatch(/alphaPerK or a known material/);
  });
});
