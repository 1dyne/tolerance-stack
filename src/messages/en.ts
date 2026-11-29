import type { Messages, Ctx } from "./types.js";
import type { StackAnalysis } from "../types.js";
import { n2, pct, perBase } from "./format.js";
import { findPreset, THERMAL_MATERIALS } from "../presets.js";

const reqText = (a: StackAnalysis) => {
  const q = a.requirement;
  if (!q) return "no requirement";
  if (q.min != null && q.max != null) return `${n2(q.min)} to ${n2(q.max)} mm`;
  if (q.min != null) return `at least ${n2(q.min)} mm`;
  return `at most ${n2(q.max!)} mm`;
};

const mcSentence = (a: StackAnalysis) => {
  const p = a.monteCarlo?.outOfSpec;
  if (p == null) return "";
  if (p === 0) return " The simulation found no build that fails.";
  const { n, base } = perBase(p);
  return ` In the simulation about ${n} of every ${base.toLocaleString("en-US")} builds do not fit.`;
};

export const en: Messages = {
  glossary: {
    worstCase: "Worst case: the result if every part happens to be made at the worst end of its tolerance at the same time.",
    statistical: "Statistical: errors partly cancel in real builds, so this is the range that about 99.7 % of builds fall into.",
    monteCarlo: "Simulation: the computer builds tens of thousands of random assemblies and counts how many do not fit."
  },
  evidence(a) {
    const mc = a.monteCarlo;
    return [
      `gap as designed ${n2(a.nominal)} mm`,
      `worst case ${n2(a.worstCase.min)} to ${n2(a.worstCase.max)} mm`,
      `statistical (RSS ${a.rss.sigma}σ) ${n2(a.rss.min)} to ${n2(a.rss.max)} mm`,
      `modified RSS (×${a.mrss.factor.toFixed(2)}) ${n2(a.mrss.min)} to ${n2(a.mrss.max)} mm`,
      mc ? `Monte Carlo ${mc.samples} runs (seed ${mc.seed})${mc.outOfSpec != null ? `: ${pct(mc.outOfSpec)} out of spec` : ""}` : null,
      `required ${reqText(a)}`
    ].filter(Boolean).join("; ");
  },
  nominalFails: (c: Ctx) =>
    `"${c.title}": even built exactly to the drawing, "${c.reqLabel}" is not met. The gap is ${n2(c.a.nominal)} mm, outside the required ${reqText(c.a)}. The design itself has to change, whatever the part tolerances are.`,
  fitFails: (c: Ctx) =>
    `"${c.title}": "${c.reqLabel}" is not met. Not only in the worst case — even statistically the gap is ${n2(c.a.rss.min)} to ${n2(c.a.rss.max)} mm, outside the required ${reqText(c.a)}.${mcSentence(c.a)}`,
  fitFailsSometimes: (c: Ctx) =>
    `"${c.title}": most builds fit, some will not. Statistically the gap is ${n2(c.a.rss.min)} to ${n2(c.a.rss.max)} mm${c.rssOk === false ? " (within the stated uncertainty)" : ", which is fine"}, but in the worst case it reaches ${n2(c.a.worstCase.min)} to ${n2(c.a.worstCase.max)} mm and breaks "${c.reqLabel}" (${reqText(c.a)}).${mcSentence(c.a)}`,
  fix(c) {
    const p = c.plan; const out: string[] = []; let option = false;
    if (p.shiftForAll != null && p.shiftForAll !== 0) { out.push(p.shiftForAll > 0 ? `Open the gap by ${n2(p.shiftForAll)} mm and every build fits` : `Close the gap by ${n2(-p.shiftForAll)} mm and every build fits`); option = true; }
    if (p.shiftForMost != null && p.shiftForMost !== 0 && p.shiftForMost !== p.shiftForAll) { out.push(`${p.shiftForMost > 0 ? "Opening" : "Closing"} it by ${n2(Math.abs(p.shiftForMost))} mm is enough for most builds`); option = true; }
    if (p.tighten?.feasible) { out.push(`${option ? "Or tighten" : "Tighten"} "${p.tighten.label}" from ±${n2(p.tighten.fromHalf)} mm to ±${n2(p.tighten.toHalf)} mm`); option = true; }
    if (p.suggestAdjustable) out.push(p.handPlaced
      ? "Print a locating feature (slot, ledge) instead of hand-placed tape, or use a fit you can adjust at assembly (slotted hole and screw)"
      : "Locate the two parts directly on each other (ledge, dowel pin) so the errors do not add up through many parts, or use a fit you can adjust at assembly (slotted hole and screw)");
    return out.join(". ") + (out.length ? "." : "");
  },
  suggestedFix(c) {
    const parts = (c.sides ?? []).map((s) => {
      const wc = s.side === "min"
        ? `in the worst case the gap falls ${n2(s.worstCaseViolation)} mm short of the required minimum ${n2(s.limit)} mm`
        : `in the worst case the gap is ${n2(s.worstCaseViolation)} mm over the allowed maximum ${n2(s.limit)} mm`;
      const st = s.rssViolation > 1e-9 ? `statistically still ${n2(s.rssViolation)} mm ${s.side === "min" ? "short" : "over"}` : `statistically ${n2(-s.rssViolation)} mm to spare`;
      return `"${s.label}": ${wc} (${st})`;
    });
    const narrow = c.plan.windowTooNarrow ? " The allowed window is narrower than the sum of the part tolerances, so moving one size alone cannot fix it." : "";
    return `"${c.title}": ${parts.join(". ")}.${narrow}`;
  },
  suggestedFixEvidence(c) {
    const p = c.plan;
    return [
      p.shiftForAll != null ? `gap change for all builds ${p.shiftForAll >= 0 ? "+" : ""}${n2(p.shiftForAll)} mm` : "no gap change fits all builds",
      p.shiftForMost != null ? `gap change for most builds ${p.shiftForMost >= 0 ? "+" : ""}${n2(p.shiftForMost)} mm` : null,
      p.tighten ? `"${p.tighten.label}" ±${n2(p.tighten.fromHalf)} → ±${n2(p.tighten.toHalf)} mm${p.tighten.feasible ? "" : " (not enough alone)"}` : null
    ].filter(Boolean).join("; ");
  },
  topContributor: (c) => {
    const t = c.a.contributions[0]!;
    return `"${c.title}": the dimension that moves the gap most is "${t.label}" (${Math.round(t.worstCaseShare * 100)}% of the tolerance budget). Making it more precise or adjustable helps most.`;
  },
  topContributorEvidence: (c) => c.a.contributions.slice(0, 4).map((x) => `${x.label} ±${n2(x.worstCaseMm)} mm (${Math.round(x.worstCaseShare * 100)}%)`).join("; "),
  assumed: (c, count, notes) => {
    const parts: string[] = [];
    if (count) parts.push(`${count} tolerance value(s) are assumptions, not checked data`);
    if (notes.length) parts.push(`${notes.length} thing(s) had to be assumed to build the stack`);
    return `"${c.title}": ${parts.join("; ")}. Measuring the real parts or checking the source may change the result.`;
  },
  assumedEvidence: (_c, items, notes) => [...items.map((i) => `${i.label}: ${i.basis}`), ...notes].join("; "),
  basisName: (basis) => {
    if (basis.startsWith("thermal:")) {
      const m = THERMAL_MATERIALS.find((x) => `thermal:${x.id}` === basis);
      return m ? `${m.title} expansion coefficient` : "expansion coefficient from the input";
    }
    return findPreset(basis)?.title ?? basis;
  }
};
