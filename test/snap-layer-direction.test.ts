import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("snap-layer-direction", () => {
  it("passes a hook printed lying down", () => {
    expect(only("snap-layer-direction", input([{ id: "s", type: "snap", beamAxis: "horizontal" }])).findings).toEqual([]);
  });
  it("warns on a standing hook in FDM, not in resin", () => {
    expect(severities(only("snap-layer-direction", input([{ id: "s", type: "snap", beamAxis: "vertical" }])))).toEqual(["warning"]);
    expect(only("snap-layer-direction", input([{ id: "s", type: "snap", beamAxis: "vertical" }], { process: RESIN })).findings).toEqual([]);
  });
});
