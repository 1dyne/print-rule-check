import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("clamped-plastic-creep", () => {
  it("passes a screw that does not clamp printed plastic", () => {
    expect(only("clamped-plastic-creep", input([{ id: "s", type: "screw", screw: "M4", method: "clearance", clampsPrintedPart: false }])).findings).toEqual([]);
  });
  it("warns in a measurement path, informs in a structural one", () => {
    expect(severities(only("clamped-plastic-creep", input([{ id: "s", type: "screw", clampsPrintedPart: true, loadPath: "measurement" }])))).toEqual(["warning"]);
    expect(severities(only("clamped-plastic-creep", input([{ id: "s", type: "screw", clampsPrintedPart: true, loadPath: "structural" }])))).toEqual(["info"]);
  });
  it("skips when it is not said what the screw clamps", () => {
    expect(only("clamped-plastic-creep", input([{ id: "s", type: "screw", screw: "M3" }])).skipped).toHaveLength(1);
  });
});
