import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

const insert = { name: "M3 test insert", recommendedHoleMm: 4.0, lengthMm: 5.7, outerDiameterMm: 5.0 };

describe("heat-insert-hole", () => {
  it("passes a hole that matches the datasheet", () => {
    expect(only("heat-insert-hole", input([{ id: "i", type: "screw", screw: "M3", method: "heat_insert", holeDiameterMm: 4.0, depthMm: 7, wallAroundMm: 2.5, axis: "vertical", insert }])).findings).toEqual([]);
  });
  it("warns on wrong diameter, shallow hole and thin wall; informs on a horizontal insert", () => {
    expect(severities(only("heat-insert-hole", input([{ id: "i", type: "screw", screw: "M3", method: "heat_insert", holeDiameterMm: 3.5, depthMm: 5.7, wallAroundMm: 1, axis: "horizontal", insert }])))).toEqual(["warning", "warning", "warning", "info"]);
  });
  it("skips (does not guess) without datasheet values", () => {
    const r = only("heat-insert-hole", input([{ id: "i", type: "screw", screw: "M3", method: "heat_insert", holeDiameterMm: 4 }]));
    expect(r.findings).toEqual([]);
    expect(r.skipped.flatMap((s) => s.needs)).toContain("p.i.insert.recommendedHoleMm");
  });
});
