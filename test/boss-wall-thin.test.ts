import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("boss-wall-thin", () => {
  it("passes a 6 mm boss with a 2.7 mm hole", () => {
    expect(only("boss-wall-thin", input([{ id: "b", type: "boss", outerDiameterMm: 6, holeDiameterMm: 2.7, heightMm: 21 }])).findings).toEqual([]);
  });
  it("warns on a thin wall and on a slender standoff", () => {
    expect(severities(only("boss-wall-thin", input([{ id: "b", type: "boss", outerDiameterMm: 4, holeDiameterMm: 3, heightMm: 5 }])))).toEqual(["warning"]);
    expect(severities(only("boss-wall-thin", input([{ id: "b", type: "boss", outerDiameterMm: 4, heightMm: 30 }])))).toEqual(["warning"]);
  });
});
