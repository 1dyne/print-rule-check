import { describe, expect, it } from "vitest";
import { boxMesh, FDM, onlyMesh, severities } from "./helpers.js";

describe("mesh-not-watertight", () => {
  it("passes a closed box", () => {
    expect(onlyMesh("mesh-not-watertight", { process: FDM, parts: [{ id: "c", mesh: boxMesh(0, 0, 0, 10, 10, 10) }] }).findings).toEqual([]);
  });
  it("warns on a box with a missing triangle", () => {
    const m = boxMesh(0, 0, 0, 10, 10, 10);
    const open = { positions: m.positions, indices: m.indices.slice(3) };
    const r = onlyMesh("mesh-not-watertight", { process: FDM, parts: [{ id: "c", mesh: open }] }, { locale: "en" });
    expect(severities(r)).toEqual(["warning"]);
    expect(r.findings[0]!.evidence).toContain("3 open edges");
  });
});
