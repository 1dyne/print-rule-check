import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("resin-drain-hole (Formlabs 0.75 mm)", () => {
  it("passes a hollow resin part with a 1 mm drain", () => {
    expect(only("resin-drain-hole", input([], { process: RESIN, part: { hollow: { enclosed: true, drainHoleDiameterMm: 1 } } })).findings).toEqual([]);
  });
  it("blocks an enclosed hollow without drain and warns on a drain under 0.75 mm", () => {
    expect(severities(only("resin-drain-hole", input([], { process: RESIN, part: { hollow: { enclosed: true, drainHoleDiameterMm: 0 } } })))).toEqual(["blocked"]);
    expect(severities(only("resin-drain-hole", input([], { process: RESIN, part: { hollow: { enclosed: true, drainHoleDiameterMm: 0.5 } } })))).toEqual(["warning"]);
  });
  it("does not apply to FDM", () => {
    expect(only("resin-drain-hole", input([], { part: { hollow: { enclosed: true, drainHoleDiameterMm: 0 } } })).findings).toEqual([]);
  });
});
