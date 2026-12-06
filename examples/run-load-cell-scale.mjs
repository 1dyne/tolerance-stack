// Run the load-cell scale example: node examples/run-load-cell-scale.mjs [ko|en]
import { readFileSync } from "node:fs";
import { checkTolerances } from "../dist/index.js";

const input = JSON.parse(readFileSync(new URL("./load-cell-scale.json", import.meta.url), "utf8"));
const locale = process.argv[2] === "en" ? "en" : "ko";
const r = checkTolerances(input, { locale });
const f = (x) => x.toFixed(2);
for (const a of r.analyses) {
  const mc = a.monteCarlo;
  console.log(`\n# ${a.id}: nominal ${f(a.nominal)} | WC ${f(a.worstCase.min)}..${f(a.worstCase.max)} | RSS ${f(a.rss.min)}..${f(a.rss.max)} | MRSS ${f(a.mrss.min)}..${f(a.mrss.max)} | MC out-of-spec ${mc?.outOfSpec != null ? (mc.outOfSpec * 100).toFixed(2) + "%" : "-"}`);
}
console.log("\nsummary", r.summary);
for (const x of r.findings) console.log(`\n[${x.severity}] ${x.ruleId} (${x.affected.join(", ")})\n  ${x.message}\n  근거/evidence: ${x.evidence}${x.fix ? `\n  fix: ${x.fix}` : ""}`);
console.log("\nskipped:");
for (const s of r.skipped) console.log(`  ${s.ruleId}: ${s.why}`);
