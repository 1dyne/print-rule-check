import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("wall-too-thin", () => {
  it("passes a wall of two line widths", () => {
    expect(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.8 }])).findings).toEqual([]);
  });
  it("warns below two line widths and blocks below a quarter line (Cura min_feature_size)", () => {
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.6 }])))).toEqual(["warning"]);
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.08 }])))).toEqual(["blocked"]);
  });
  it("scales with nozzle diameter", () => {
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 1.0 }], { process: { nozzleMm: 0.6 } })))).toEqual(["warning"]);
  });
  it("uses resin limits", () => {
    expect(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.3 }], { process: RESIN })).findings).toEqual([]);
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.3, freeStanding: true }], { process: RESIN })))).toEqual(["warning"]);
  });
  it("skips without thickness", () => {
    expect(only("wall-too-thin", input([{ id: "w", type: "wall" }])).skipped).toHaveLength(1);
  });
});
