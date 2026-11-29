import { describe, expect, it } from "vitest";
import { boxMesh, FDM, onlyMesh, severities } from "./helpers.js";

describe("mesh-tiny-shells", () => {
  it("passes two real bodies", () => {
    expect(onlyMesh("mesh-tiny-shells", { process: FDM, parts: [{ id: "c", mesh: boxMesh(20, 0, 0, 30, 10, 10, boxMesh(0, 0, 0, 10, 10, 10)) }] }).findings).toEqual([]);
  });
  it("warns on a speck next to the body", () => {
    expect(severities(onlyMesh("mesh-tiny-shells", { process: FDM, parts: [{ id: "c", mesh: boxMesh(20, 0, 0, 20.5, 0.5, 0.5, boxMesh(0, 0, 0, 10, 10, 10)) }] }))).toEqual(["warning"]);
  });
});
