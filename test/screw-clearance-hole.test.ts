import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("screw-clearance-hole (Hubs: d + 0.25 mm)", () => {
  it("passes an M3 3.25 mm hole", () => {
    expect(only("screw-clearance-hole", input([{ id: "s", type: "screw", screw: "M3", method: "clearance", holeDiameterMm: 3.25 }])).findings).toEqual([]);
  });
  it("blocks a hole smaller than the screw, warns when tight, informs when loose", () => {
    expect(severities(only("screw-clearance-hole", input([{ id: "s", type: "screw", screw: "M3", method: "clearance", holeDiameterMm: 2.9 }])))).toEqual(["blocked"]);
    expect(severities(only("screw-clearance-hole", input([{ id: "s", type: "screw", screw: "M3", method: "clearance", holeDiameterMm: 3.1, axis: "vertical" }])))).toEqual(["warning"]);
    expect(severities(only("screw-clearance-hole", input([{ id: "s", type: "screw", screw: "M3", method: "clearance", holeDiameterMm: 4.2 }])))).toEqual(["info"]);
  });
});
