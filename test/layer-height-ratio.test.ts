import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("layer-height-ratio", () => {
  it("passes 0.2 mm on a 0.4 mm nozzle", () => {
    expect(only("layer-height-ratio", input([])).findings).toEqual([]);
  });
  it("warns when the layer is too thick for the nozzle", () => {
    expect(severities(only("layer-height-ratio", input([], { process: { layerHeightMm: 0.35 } })))).toEqual(["warning"]);
  });
  it("info when very thin", () => {
    expect(severities(only("layer-height-ratio", input([], { process: { layerHeightMm: 0.03 } })))).toEqual(["info"]);
  });
  it("skips without layer height", () => {
    expect(only("layer-height-ratio", input([], { process: { layerHeightMm: undefined } })).skipped).toHaveLength(1);
  });
});
