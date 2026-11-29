import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("resin-drain-hole", () => {
  it("passes a hollow resin part with a 4 mm drain", () => {
    expect(only("resin-drain-hole", input([], { process: RESIN, part: { hollow: { enclosed: true, drainHoleDiameterMm: 4 } } })).findings).toEqual([]);
  });
  it("blocks an enclosed hollow without drain and warns on a small drain", () => {
    expect(severities(only("resin-drain-hole", input([], { process: RESIN, part: { hollow: { enclosed: true, drainHoleDiameterMm: 0 } } })))).toEqual(["blocked"]);
    expect(severities(only("resin-drain-hole", input([], { process: RESIN, part: { hollow: { enclosed: true, drainHoleDiameterMm: 2 } } })))).toEqual(["warning"]);
  });
  it("does not apply to FDM", () => {
    expect(only("resin-drain-hole", input([], { part: { hollow: { enclosed: true, drainHoleDiameterMm: 0 } } })).findings).toEqual([]);
  });
});
