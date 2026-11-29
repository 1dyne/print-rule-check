import { describe, expect, it } from "vitest";
import { boxMesh, FDM, onlyMesh, severities } from "./helpers.js";

describe("mesh-bed-size", () => {
  it("passes a mesh that fits", () => {
    expect(onlyMesh("mesh-bed-size", { process: FDM, parts: [{ id: "c", mesh: boxMesh(0, 0, 0, 100, 100, 50) }] }).findings).toEqual([]);
  });
  it("blocks a mesh larger than the bed", () => {
    expect(severities(onlyMesh("mesh-bed-size", { process: FDM, parts: [{ id: "c", mesh: boxMesh(0, 0, 0, 300, 100, 50) }] }))).toEqual(["blocked"]);
  });
  it("skips without bed size", () => {
    expect(onlyMesh("mesh-bed-size", { process: { ...FDM, bedMm: undefined }, parts: [{ id: "c", mesh: boxMesh(0, 0, 0, 10, 10, 10) }] }).skipped).toHaveLength(1);
  });
});
