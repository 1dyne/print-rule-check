import { describe, expect, it } from "vitest";
import { snapStrain } from "../src/index.js";
import { input, only, severities } from "./helpers.js";

describe("snap-strain", () => {
  it("computes the cantilever strain", () => {
    expect(snapStrain(1.5, 1, 15)).toBeCloseTo(0.01, 6);
  });
  it("passes a long, thin hook in PLA", () => {
    expect(only("snap-strain", input([{ id: "s", type: "snap", lengthMm: 15, thicknessMm: 1.5, deflectionMm: 1 }])).findings).toEqual([]);
  });
  it("warns, then blocks, as the hook gets shorter", () => {
    expect(severities(only("snap-strain", input([{ id: "s", type: "snap", lengthMm: 11, thicknessMm: 1.5, deflectionMm: 1 }])))).toEqual(["warning"]);
    expect(severities(only("snap-strain", input([{ id: "s", type: "snap", lengthMm: 6, thicknessMm: 2, deflectionMm: 1 }])))).toEqual(["blocked"]);
  });
  it("accepts the same hook in PETG", () => {
    expect(only("snap-strain", input([{ id: "s", type: "snap", lengthMm: 11, thicknessMm: 1.5, deflectionMm: 1 }], { process: { material: "PETG" } })).findings).toEqual([]);
  });
  it("skips an unknown material", () => {
    expect(only("snap-strain", input([{ id: "s", type: "snap", lengthMm: 11, thicknessMm: 1.5, deflectionMm: 1 }], { process: { material: "wood-fill" } })).skipped[0]!.why).toContain("wood-fill");
  });
});
