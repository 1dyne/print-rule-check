import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("nut-trap", () => {
  it("passes a 5.9 mm pocket, 3 mm deep, for M3", () => {
    expect(only("nut-trap", input([{ id: "n", type: "screw", screw: "M3", method: "nut_trap", pocketAcrossFlatsMm: 5.9, pocketDepthMm: 3 }])).findings).toEqual([]);
  });
  it("blocks a pocket smaller than the nut, warns when tight or shallow", () => {
    expect(severities(only("nut-trap", input([{ id: "n", type: "screw", screw: "M3", method: "nut_trap", pocketAcrossFlatsMm: 5.4, pocketDepthMm: 3 }])))).toEqual(["blocked"]);
    expect(severities(only("nut-trap", input([{ id: "n", type: "screw", screw: "M3", method: "nut_trap", pocketAcrossFlatsMm: 5.6, pocketDepthMm: 2 }])))).toEqual(["warning", "warning"]);
  });
  it("uses a nut size given in the input", () => {
    expect(severities(only("nut-trap", input([{ id: "n", type: "screw", method: "nut_trap", nut: { acrossFlatsMm: 6, thicknessMm: 2.4 }, pocketAcrossFlatsMm: 5.9, pocketDepthMm: 3 }])))).toEqual(["blocked"]);
  });
});
