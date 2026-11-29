import { describe, expect, it } from "vitest";
import { boxMesh, FDM, onlyMesh, severities } from "./helpers.js";

describe("mesh-degenerate-triangles", () => {
  it("passes a clean box", () => {
    expect(onlyMesh("mesh-degenerate-triangles", { process: FDM, parts: [{ id: "c", mesh: boxMesh(0, 0, 0, 10, 10, 10) }] }).findings).toEqual([]);
  });
  it("informs on a zero-area triangle", () => {
    const m = boxMesh(0, 0, 0, 10, 10, 10);
    expect(severities(onlyMesh("mesh-degenerate-triangles", { process: FDM, parts: [{ id: "c", mesh: { positions: m.positions, indices: [...m.indices, 0, 0, 1] } }] }))).toEqual(["info"]);
  });
});
