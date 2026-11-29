import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("living-hinge", () => {
  it("passes a flat 0.5 mm PP hinge", () => {
    expect(only("living-hinge", input([{ id: "h", type: "livingHinge", thicknessMm: 0.5, printedFlat: true }], { process: { material: "PP" } })).findings).toEqual([]);
  });
  it("warns on a PLA hinge that is too thick and not flat", () => {
    expect(severities(only("living-hinge", input([{ id: "h", type: "livingHinge", thicknessMm: 1.2, printedFlat: false }])))).toEqual(["warning", "warning", "warning"]);
  });
});
