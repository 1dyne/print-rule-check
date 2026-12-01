import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("hole-too-small (Protolabs 2.0 mm FDM, Formlabs 0.5 mm resin)", () => {
  it("passes a 2 mm hole", () => {
    expect(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 2, axis: "vertical" }])).findings).toEqual([]);
  });
  it("warns below 2 mm in FDM", () => {
    expect(severities(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 1.5 }])))).toEqual(["warning"]);
    expect(severities(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 0.6 }])))).toEqual(["warning"]);
  });
  it("uses 0.5 mm for resin", () => {
    expect(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 0.5 }], { process: RESIN })).findings).toEqual([]);
    expect(severities(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 0.4 }], { process: RESIN })))).toEqual(["warning"]);
  });
});
