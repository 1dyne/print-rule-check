import { describe, expect, it } from "vitest";
import { boxMesh, FDM, onlyMesh, severities } from "./helpers.js";

const flip = (idx: number[], tris: number[]) => { const out = idx.slice(); for (const t of tris) { const a = out[t * 3 + 1]!; out[t * 3 + 1] = out[t * 3 + 2]!; out[t * 3 + 2] = a; } return out; };

describe("mesh-inconsistent-normals", () => {
  it("passes a correctly wound box", () => {
    expect(onlyMesh("mesh-inconsistent-normals", { process: FDM, parts: [{ id: "c", mesh: boxMesh(0, 0, 0, 10, 10, 10) }] }).findings).toEqual([]);
  });
  it("warns on one flipped face and on an inside-out box", () => {
    const m = boxMesh(0, 0, 0, 10, 10, 10);
    expect(severities(onlyMesh("mesh-inconsistent-normals", { process: FDM, parts: [{ id: "c", mesh: { positions: m.positions, indices: flip(m.indices, [0]) } }] }))).toEqual(["warning"]);
    const all = flip(m.indices, [...Array(12).keys()]);
    const r = onlyMesh("mesh-inconsistent-normals", { process: FDM, parts: [{ id: "c", mesh: { positions: m.positions, indices: all } }] }, { locale: "en" });
    expect(r.findings[0]!.message).toContain("inside out");
  });
});
