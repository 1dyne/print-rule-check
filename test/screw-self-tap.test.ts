import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("screw-self-tap", () => {
  it("passes an M3 into a 2.5 mm pilot, 7 mm deep, 3 mm wall", () => {
    expect(only("screw-self-tap", input([{ id: "s", type: "screw", screw: "M3", method: "self_tap", holeDiameterMm: 2.5, engagementMm: 7, wallAroundMm: 3 }])).findings).toEqual([]);
  });
  it("warns on a large pilot, short engagement and thin wall", () => {
    expect(severities(only("screw-self-tap", input([{ id: "s", type: "screw", screw: "M3", method: "self_tap", holeDiameterMm: 3, engagementMm: 4, wallAroundMm: 1.2 }])))).toEqual(["warning", "warning", "warning"]);
  });
});
