// Prints the README rule table from RULES: npm run build && node scripts/rule-table.mjs
import { RULES } from "../dist/index.js";
const esc = (s) => String(s).replace(/\|/g, "\\|");
console.log("| id | level | max severity | threshold | source | assumption → verify against |");
console.log("|---|---|---|---|---|---|");
for (const r of RULES) console.log(`| \`${r.id}\` | ${r.level} | ${r.maxSeverity} | ${esc(r.threshold)} | ${esc(r.source ?? "—")} | ${r.assumption ? `yes → ${esc(r.verifyAgainst ?? "")}` : "no"} |`);
