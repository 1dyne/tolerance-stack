import { describe, expect, it } from "vitest";
import { checkTolerances } from "../src/index.js";

describe("rule assumed-tolerance", () => {
  it("silent when every tolerance comes from the input", () => {
    const r = checkTolerances({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 5, tolerance: 0.1, direction: 1 }] }] });
    expect(r.findings.filter((f) => f.ruleId === "assumed-tolerance")).toEqual([]);
  });
  it("lists contributors whose preset is an assumption", () => {
    const r = checkTolerances({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 20, preset: "fdm-desktop", direction: 1 }, { id: "b", nominal: 5, tolerance: 0.1, direction: -1 }] }] });
    const f = r.findings.filter((x) => x.ruleId === "assumed-tolerance");
    expect(f).toHaveLength(1);
    expect(f[0]!.affected).toEqual(["s", "s.a"]);
    // evidence names the preset for people, not its id
    expect(f[0]!.evidence).toContain("FDM 출력 (잘 맞춘 가정용 프린터)");
    expect(f[0]!.evidence).not.toContain("fdm-desktop");
  });
  it("reports the stack's own `assumed` notes", () => {
    const r = checkTolerances({ stacks: [{ id: "s", contributors: [{ id: "a", nominal: 5, tolerance: 0.1, direction: 1 }], assumed: ["자리 크기는 바깥 크기에서 벽 두께를 빼서 구했어요"] }] });
    const f = r.findings.find((x) => x.ruleId === "assumed-tolerance")!;
    expect(f.message).toContain("1가지를 가정했어요");
    expect(f.evidence).toContain("벽 두께를 빼서");
  });
});
