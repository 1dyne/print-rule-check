// Runs the Samantha examples against the built package: node scripts/run-example.mjs [ko|en]
import { readFileSync, readdirSync } from "node:fs";
import { checkMesh, checkPrint } from "../dist/index.js";

const locale = process.argv[2] === "en" ? "en" : "ko";
const show = (title, r) => {
  console.log(`\n## ${title}\nsummary: ${JSON.stringify(r.summary)}`);
  for (const f of r.findings) console.log(`- [${f.severity}] ${f.ruleId} (${f.affected.join(", ")})\n    ${f.message}\n    ${f.evidence}${f.fix ? `\n    → ${f.fix}` : ""}`);
  if (r.skipped.length) console.log(`skipped (${r.skipped.length}):\n${r.skipped.map((s) => `  · ${s.ruleId}: ${s.why}`).join("\n")}`);
};
for (const file of ["examples/sam-scale.json", "examples/sam-scale-slot-v0.json"]) show(file, checkPrint(JSON.parse(readFileSync(file, "utf8")), { locale }));
const dir = "examples/sam-stl";
const parts = readdirSync(dir).filter((f) => f.endsWith(".stl")).map((f) => ({ id: f.replace(/\.stl$/, ""), stlAscii: readFileSync(`${dir}/${f}`, "latin1") }));
show("examples/sam-stl (mesh)", checkMesh({ process: { kind: "fdm", nozzleMm: 0.4, material: "PLA", supportsAllowed: false }, parts }, { locale }));
