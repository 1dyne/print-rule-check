import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("overhang-unsupported", () => {
  it("passes a 40° overhang", () => {
    expect(only("overhang-unsupported", input([{ id: "o", type: "overhang", angleDeg: 40 }])).findings).toEqual([]);
  });
  it("warns on 60° without supports and blocks a flat ceiling", () => {
    expect(severities(only("overhang-unsupported", input([{ id: "o", type: "overhang", angleDeg: 60 }])))).toEqual(["warning"]);
    expect(severities(only("overhang-unsupported", input([{ id: "o", type: "overhang", angleDeg: 90 }])))).toEqual(["blocked"]);
  });
  it("only informs when supports are allowed", () => {
    expect(severities(only("overhang-unsupported", input([{ id: "o", type: "overhang", angleDeg: 90 }], { process: { supportsAllowed: true } })))).toEqual(["info"]);
    expect(only("overhang-unsupported", input([{ id: "o", type: "overhang", angleDeg: 90, supported: true }], { process: { supportsAllowed: true } })).findings).toEqual([]);
  });
  it("skips when supportsAllowed is unknown", () => {
    expect(only("overhang-unsupported", input([{ id: "o", type: "overhang", angleDeg: 60 }], { process: { supportsAllowed: undefined } })).skipped).toHaveLength(1);
  });
});
