import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("wall-too-thin (Prusa perimeters, Hubs enclosure wall, Formlabs resin)", () => {
  it("passes two perimeters (0.9 mm at a 0.4 nozzle) on a free-standing feature", () => {
    expect(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.9, freeStanding: true }])).findings).toEqual([]);
  });
  it("warns below two perimeters and blocks below one", () => {
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.8 }])))).toEqual(["warning"]);
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.4 }])))).toEqual(["blocked"]);
  });
  it("scales with nozzle diameter", () => {
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 1.2 }], { process: { nozzleMm: 0.6 } })))).toEqual(["warning"]);
  });
  it("informs when a braced enclosure wall is under 2 mm", () => {
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 1.2, freeStanding: false }])))).toEqual(["info"]);
    expect(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 2, freeStanding: false }])).findings).toEqual([]);
  });
  it("uses the Formlabs 0.2 mm resin limit", () => {
    expect(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.2, freeStanding: true }], { process: RESIN })).findings).toEqual([]);
    expect(severities(only("wall-too-thin", input([{ id: "w", type: "wall", thicknessMm: 0.15 }], { process: RESIN })))).toEqual(["warning"]);
  });
  it("skips without thickness", () => {
    expect(only("wall-too-thin", input([{ id: "w", type: "wall" }])).skipped).toHaveLength(1);
  });
});
