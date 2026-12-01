import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("pin-too-thin (Hubs < 5 mm FDM, Formlabs wires for resin)", () => {
  it("passes a 5 mm pin, 10 mm long", () => {
    expect(only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 5, heightMm: 10, axis: "vertical" }])).findings).toEqual([]);
  });
  it("warns on a thin vertical pin and mentions layer weakness", () => {
    const r = only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 2.4, heightMm: 4, axis: "vertical" }]), { locale: "en" });
    expect(severities(r)).toEqual(["warning"]);
    expect(r.findings[0]!.message).toContain("between layers");
  });
  it("blocks a pin thinner than two lines and warns when slender", () => {
    expect(severities(only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 0.6, heightMm: 1 }])))).toEqual(["blocked"]);
    expect(severities(only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 6, heightMm: 40 }])))).toEqual(["warning"]);
  });
  it("uses Formlabs wire sizes for resin", () => {
    expect(only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 0.3, heightMm: 7 }], { process: RESIN })).findings).toEqual([]);
    expect(severities(only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 0.4, heightMm: 20 }], { process: RESIN })))).toEqual(["warning"]);
  });
});
