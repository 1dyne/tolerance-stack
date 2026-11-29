import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { checkTolerances } from "../src/index.js";
import type { ToleranceInput } from "../src/types.js";

const input = JSON.parse(readFileSync(new URL("../examples/sam-scale.json", import.meta.url), "utf8")) as ToleranceInput;
const r = checkTolerances(input);
const by = (stack: string) => r.findings.filter((f) => f.affected[0] === stack);

describe("Samantha stock scale example", () => {
  it("runs and analyses every complete stack", () => {
    expect(r.analyses.map((a) => a.id)).toEqual(["board-in-pocket", "board-in-pocket-printed-ledge", "usb-notch-z", "usb-notch-x", "plate-clearance", "plate-to-strip"]);
  });
  it("taped bracket behind the board: blocked — hand placement eats the whole 0.5 mm play", () => {
    const f = by("board-in-pocket").find((x) => x.ruleId === "fit-fails")!;
    expect(f.severity).toBe("blocked");
    expect(r.analyses[0]!.contributions[0]!.id).toBe("lip-position");
    expect(f.fix).toContain("테이프 대신");
  });
  it("printed ledge instead of tape: down to a warning (most builds fit)", () => {
    const sev = by("board-in-pocket-printed-ledge").filter((x) => x.ruleId.startsWith("fit-")).map((x) => x.severity);
    expect(sev).toEqual(["warning"]);
  });
  it("USB notch: no fit problem in either direction", () => {
    for (const id of ["usb-notch-z", "usb-notch-x"]) expect(by(id).filter((x) => x.severity !== "info")).toEqual([]);
  });
  it("plate clearance under 5 kg and plate-to-strip gap: most builds fit, some will not", () => {
    expect(by("plate-clearance").find((x) => x.ruleId === "fit-fails-sometimes")!.severity).toBe("warning");
    expect(by("plate-to-strip").find((x) => x.ruleId === "fit-fails-sometimes")!.severity).toBe("warning");
  });
  it("USB plug reach is skipped (plug length unknown), not passed", () => {
    expect(r.skipped.some((s) => s.ruleId === "fit-fails" && s.why.includes("usb-plug-reach"))).toBe(true);
  });
  it("summary is stable (seeded Monte Carlo)", () => {
    expect(r.summary).toEqual({ blocked: 1, warning: 3, info: 15 });
    expect(r.analyses.map((a) => a.monteCarlo!.outOfSpec)).toMatchSnapshot();
  });
});
