import { describe, expect, it } from "vitest";
import { overhangArea } from "../src/index.js";
import { boxMesh, FDM, onlyMesh, severities } from "./helpers.js";

// A 10×10×5 block with a 30×30×2 plate floating above it: the plate's underside (900 − 0 mm², it is a separate shell) overhangs.
const tee = boxMesh(-15, -15, 5, 15, 15, 7, boxMesh(-5, -5, 0, 5, 5, 5));

describe("mesh-overhang-area", () => {
  it("ignores faces lying on the bed", () => {
    expect(overhangArea(boxMesh(0, 0, 0, 10, 10, 10), 45)).toBe(0);
    expect(onlyMesh("mesh-overhang-area", { process: FDM, parts: [{ id: "c", mesh: boxMesh(0, 0, 0, 10, 10, 10) }] }).findings).toEqual([]);
  });
  it("measures the underside of a shelf and warns without supports", () => {
    expect(overhangArea(tee, 45)).toBeCloseTo(900, 6);
    expect(severities(onlyMesh("mesh-overhang-area", { process: FDM, parts: [{ id: "t", mesh: tee }] }))).toEqual(["warning"]);
    expect(severities(onlyMesh("mesh-overhang-area", { process: { ...FDM, supportsAllowed: true }, parts: [{ id: "t", mesh: tee }] }))).toEqual(["info"]);
  });
});
