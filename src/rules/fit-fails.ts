import type { Rule } from "./context.js";
import { affectedOf, classify } from "./context.js";

/** blocked: worst case violates a must requirement by more than the stated uncertainty AND the RSS limits fail too. */
export const fitFails: Rule = {
  info: {
    id: "fit-fails",
    title: "Fit fails even statistically (worst case and RSS both violate the requirement)",
    source: "Worst-case and RSS stack-up methods as described in the README (Methods). The decision rule (blocked only when both fail) is this package's own policy.",
    assumption: true
  },
  run(ctx) {
    if (classify(ctx) !== "fails") return [];
    const must = (ctx.a.requirement?.kind ?? "must") === "must";
    return [{
      ruleId: "fit-fails",
      severity: must ? "blocked" : "warning",
      affected: affectedOf(ctx),
      message: ctx.m.fitFails(ctx),
      evidence: ctx.m.evidence(ctx.a),
      fix: ctx.m.fix(ctx) || undefined
    }];
  }
};
