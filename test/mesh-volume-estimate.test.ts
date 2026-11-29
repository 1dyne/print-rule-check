import { describe, expect, it } from "vitest";
import { boxMesh, FDM, onlyMesh } from "./helpers.js";

describe("mesh-volume-estimate", () => {
  it("reports volume and PLA mass for a closed 10 mm cube", () => {
    const r = onlyMesh("mesh-volume-estimate", { process: FDM, parts: [{ id: "c", mesh: boxMesh(0, 0, 0, 10, 10, 10) }] }, { locale: "en" });
    expect(r.findings[0]!.severity).toBe("info");
    expect(r.findings[0]!.evidence).toBe("volume 1 cm³, PLA at most about 1.24 g");
  });
  it("skips an open mesh instead of reporting a wrong volume", () => {
    const m = boxMesh(0, 0, 0, 10, 10, 10);
    const r = onlyMesh("mesh-volume-estimate", { process: FDM, parts: [{ id: "c", mesh: { positions: m.positions, indices: m.indices.slice(3) } }] });
    expect(r.findings).toEqual([]);
    expect(r.skipped).toHaveLength(1);
  });
});
