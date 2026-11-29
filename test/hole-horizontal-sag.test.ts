import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("hole-horizontal-sag", () => {
  it("passes a small horizontal hole and any vertical hole", () => {
    expect(only("hole-horizontal-sag", input([{ id: "h", type: "hole", diameterMm: 4, axis: "horizontal" }, { id: "v", type: "hole", diameterMm: 12, axis: "vertical" }])).findings).toEqual([]);
  });
  it("warns on a 10 mm horizontal hole", () => {
    expect(severities(only("hole-horizontal-sag", input([{ id: "h", type: "hole", diameterMm: 10, axis: "horizontal" }])))).toEqual(["warning"]);
  });
  it("skips when the axis is unknown", () => {
    expect(only("hole-horizontal-sag", input([{ id: "h", type: "hole", diameterMm: 10 }])).skipped).toHaveLength(1);
  });
});
