import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("hole-too-small", () => {
  it("passes a 3 mm hole", () => {
    expect(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 3, axis: "vertical" }])).findings).toEqual([]);
  });
  it("warns at 1.5 mm and blocks at 0.6 mm on a 0.4 nozzle", () => {
    expect(severities(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 1.5 }])))).toEqual(["warning"]);
    expect(severities(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 0.6 }])))).toEqual(["blocked"]);
  });
  it("allows small resin holes", () => {
    expect(only("hole-too-small", input([{ id: "h", type: "hole", diameterMm: 0.8 }], { process: RESIN })).findings).toEqual([]);
  });
});
