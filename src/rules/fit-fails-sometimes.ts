import type { Rule } from "./context.js";
import { affectedOf, classify } from "./context.js";

/** warning: worst case violates the requirement, but the RSS limits pass — most builds fit, some will not. */
export const fitFailsSometimes: Rule = {
  info: {
    id: "fit-fails-sometimes",
    title: "Most builds fit, some will not (worst case fails, RSS passes)",
    source: "Worst-case vs RSS stack-up methods as described in the README (Methods). Severity mapping is this package's own policy.",
    assumption: true
  },
  run(ctx) {
    if (classify(ctx) !== "sometimes") return [];
    const must = (ctx.a.requirement?.kind ?? "must") === "must";
    return [{
      ruleId: "fit-fails-sometimes",
      severity: must ? "warning" : "info",
      affected: affectedOf(ctx),
      message: ctx.m.fitFailsSometimes(ctx),
      evidence: ctx.m.evidence(ctx.a),
      fix: ctx.m.fix(ctx) || undefined
    }];
  }
};
