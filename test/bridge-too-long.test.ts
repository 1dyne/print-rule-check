import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("bridge-too-long (Hubs 5 mm FDM, Formlabs 29 mm resin)", () => {
  it("passes a 5 mm FDM bridge and a 25 mm resin span", () => {
    expect(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 5 }])).findings).toEqual([]);
    expect(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 25 }], { process: RESIN })).findings).toEqual([]);
  });
  it("warns on longer spans", () => {
    expect(severities(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 8 }])))).toEqual(["warning"]);
    expect(severities(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 35 }], { process: RESIN })))).toEqual(["warning"]);
  });
  it("ignores supported bridges", () => {
    expect(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 80, supported: true }])).findings).toEqual([]);
  });
});
