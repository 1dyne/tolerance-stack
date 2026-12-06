import { describe, expect, it } from "vitest";
import raw from "../examples/load-cell-scale.json";
import { checkTolerances } from "../src/index.js";
import type { ToleranceInput } from "../src/types.js";

const input = raw as unknown as ToleranceInput;
const r = checkTolerances(input);
const by = (stack: string) => r.findings.filter((f) => f.affected[0] === stack);

describe("load-cell stock scale example", () => {
  it("runs and analyses every complete stack", () => {
    expect(r.analyses.map((a) => a.id)).toEqual(["board-in-pocket", "board-in-pocket-printed-ledge", "usb-notch-z", "usb-notch-x", "plate-clearance", "plate-to-strip"]);
  });
  it("taped bracket behind the board: blocked — hand placement eats the whole 0.5 mm play", () => {
    const f = by("board-in-pocket").find((x) => x.ruleId === "fit-fails")!;
    expect(f.severity).toBe("blocked");
    expect(r.analyses[0]!.contributions[0]!.id).toBe("lip-position");
    expect(f.message).toBe("받침대 자리가 맞지 않아 보드가 끼거나, USB를 꽂을 때 보드가 뒤로 밀려요. 100개를 만들면 약 10개가 그래요.");
    expect(f.fix).toBe("테이프로 붙이는 대신, 자리를 잡아 주는 턱이나 홈을 출력해 넣어요.");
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
