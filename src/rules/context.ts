import type { Finding, RuleInfo, Stack, StackAnalysis } from "../types.js";
import type { FixPlan } from "../fix.js";
import type { Messages } from "../messages/index.js";

export type RuleCtx = {
  a: StackAnalysis;
  stack: Stack;
  plan: FixPlan;
  m: Messages;
  locale: "ko" | "en";
  title: string;
  reqLabel: string;
};

export type Rule = { info: RuleInfo; run(ctx: RuleCtx): Finding[] };

/** Classification shared by fit-fails and fit-fails-sometimes. */
export function classify(ctx: RuleCtx): "fails" | "sometimes" | "ok" | "none" {
  const { a, stack } = ctx;
  if (a.worstCaseViolation == null) return "none";
  if (a.worstCaseViolation <= 1e-9) return "ok";
  const u = stack.uncertaintyMm ?? 0;
  if (a.worstCaseViolation > u && a.verdict.rss === "fail") return "fails";
  return "sometimes";
}

export const affectedOf = (ctx: RuleCtx, n = 3) => [ctx.a.id, ...ctx.a.contributions.filter((c) => c.worstCaseMm > 0).slice(0, n).map((c) => `${ctx.a.id}.${c.id}`)];
