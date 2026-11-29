import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("pin-too-thin", () => {
  it("passes a 4 mm pin, 8 mm long", () => {
    expect(only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 4, heightMm: 8, axis: "vertical" }])).findings).toEqual([]);
  });
  it("warns on a thin vertical pin and mentions layer weakness", () => {
    const r = only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 2.4, heightMm: 4, axis: "vertical" }]), { locale: "en" });
    expect(severities(r)).toEqual(["warning"]);
    expect(r.findings[0]!.message).toContain("between layers");
  });
  it("blocks a pin thinner than two lines and warns when slender", () => {
    expect(severities(only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 0.6, heightMm: 1 }])))).toEqual(["blocked"]);
    expect(severities(only("pin-too-thin", input([{ id: "p", type: "pin", diameterMm: 3, heightMm: 20 }])))).toEqual(["warning"]);
  });
});
