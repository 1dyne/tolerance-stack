import { describe, expect, it } from "vitest";
import { shaftInHole, partInPocket, stackUnderLid, openingToConnector, analyzeStack } from "../src/index.js";
import type { StackAnalysis } from "../src/types.js";

const A = (s: Parameters<typeof analyzeStack>[0]) => analyzeStack(s, { monteCarlo: { samples: 0 } }) as StackAnalysis;

describe("fit helpers", () => {
  it("shaftInHole: gap = hole − shaft", () => {
    const s = shaftInHole({ id: "pin", hole: { id: "hole", nominal: 3.4, tolerance: { plus: 0.18, minus: 0 } }, shaft: { id: "screw", nominal: 3, tolerance: { plus: 0, minus: 0.1 } } });
    const a = A(s);
    expect(a.nominal).toBeCloseTo(0.4, 12);
    expect(a.worstCase.min).toBeCloseTo(0.4, 12);
    expect(a.worstCase.max).toBeCloseTo(0.68, 12);
    expect(s.requirement).toMatchObject({ min: 0 });
    expect(s.requirement!.kind ?? "must").toBe("must");
  });
  it("partInPocket with one pocket dimension or two wall positions gives the same loop", () => {
    const one = A(partInPocket({ id: "p", pocket: { id: "pocket", nominal: 24.5, tolerance: 0.3 }, part: { id: "board", nominal: 24, tolerance: 0.2 }, maxPlay: 1 }));
    const two = A(partInPocket({ id: "p", walls: [{ id: "wallA", nominal: 2, tolerance: 0.15 }, { id: "wallB", nominal: 26.5, tolerance: 0.15 }], part: { id: "board", nominal: 24, tolerance: 0.2 } }));
    expect(one.worstCase).toEqual({ min: 0, max: 1 });
    expect(two.worstCase.min).toBeCloseTo(0, 12);
    expect(two.worstCase.max).toBeCloseTo(1, 12);
    expect(one.requirement).toMatchObject({ max: 1, maxKind: "should" });
  });
  it("stackUnderLid: gap = lid − Σ heights", () => {
    const a = A(stackUnderLid({ id: "lid", lid: { id: "lid", nominal: 20, tolerance: 0.2 }, parts: [{ id: "a", nominal: 8, tolerance: 0.1 }, { id: "b", nominal: 11, tolerance: 0.1 }] }));
    expect(a.nominal).toBeCloseTo(1, 12);
    expect(a.worstCase.min).toBeCloseTo(0.6, 12);
  });
  it("openingToConnector: low and high side clearances (6 mm opening, 2.5 mm plug, centred → 1.75 each side)", () => {
    const [low, high] = openingToConnector({ id: "usb", openingCenter: { id: "oc", nominal: 17, tolerance: 0.3 }, openingSize: { id: "os", nominal: 6, tolerance: 0.3 }, connectorCenter: [{ id: "floor", nominal: 2, tolerance: 0.3 }, { id: "rest", nominal: 15, tolerance: 0.2 }], connectorSize: { id: "plug", nominal: 2.5, tolerance: 0.1 } });
    const l = A(low), h = A(high);
    expect(l.nominal).toBeCloseTo(1.75, 12);
    expect(h.nominal).toBeCloseTo(1.75, 12);
    // spread: 0.3 + 0.2 + 0.3 + 0.05 + 0.15 = 1.0
    expect(l.worstCase.min).toBeCloseTo(0.75, 12);
    expect(low.id).toBe("usb-low"); expect(high.id).toBe("usb-high");
  });
  it("helpers return JSON-serialisable stacks", () => {
    const s = shaftInHole({ id: "pin", hole: { id: "hole", nominal: 3.4, preset: "it13" }, shaft: { id: "screw", nominal: 3, preset: "screw-major-6g" } });
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});
