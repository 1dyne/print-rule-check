// Runs the load-cell scale examples against the built package: node scripts/run-example.mjs [ko|en]
import { readFileSync } from "node:fs";
import { checkMesh, checkPrint } from "../dist/index.js";

const locale = process.argv[2] === "en" ? "en" : "ko";
const show = (title, r) => {
  console.log(`\n## ${title}\nsummary: ${JSON.stringify(r.summary)}`);
  for (const f of r.findings) console.log(`- [${f.severity}] ${f.ruleId} (${f.affected.join(", ")})\n    ${f.message}\n    ${f.evidence}${f.fix ? `\n    → ${f.fix}` : ""}`);
  if (r.skipped.length) console.log(`skipped (${r.skipped.length}):\n${r.skipped.map((s) => `  · ${s.ruleId}: ${s.why}`).join("\n")}`);
};
for (const file of ["examples/load-cell-scale.json", "examples/load-cell-scale-slot-v0.json"]) show(file, checkPrint(JSON.parse(readFileSync(file, "utf8")), { locale }));
// Mesh check on two generated shapes (a box and a thin plate), written as ASCII STL.
const boxStl = (x, y, z) => {
  const P = [[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0], [0, 0, z], [x, 0, z], [x, y, z], [0, y, z]];
  const F = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [2, 3, 7], [2, 7, 6], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
  return ["solid t", ...F.map((f) => `facet normal 0 0 0\n outer loop\n${f.map((i) => `  vertex ${P[i].join(" ")}`).join("\n")}\n endloop\nendfacet`), "endsolid t"].join("\n");
};
const parts = [{ id: "box-88x58x21", stlAscii: boxStl(88, 58, 21) }, { id: "plate-80x58x2.4", stlAscii: boxStl(80, 58, 2.4) }];
show("generated meshes (box, plate)", checkMesh({ process: { kind: "fdm", nozzleMm: 0.4, material: "PLA", supportsAllowed: false }, parts }, { locale }));
