import { describe, expect, it } from "vitest";
import { input, only, RESIN, severities } from "./helpers.js";

describe("bridge-too-long", () => {
  it("passes a short bridge", () => {
    expect(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 8 }])).findings).toEqual([]);
  });
  it("warns on a long bridge and blocks a very long one", () => {
    expect(severities(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 20 }])))).toEqual(["warning"]);
    expect(severities(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 80 }])))).toEqual(["blocked"]);
  });
  it("informs for resin", () => {
    expect(severities(only("bridge-too-long", input([{ id: "b", type: "bridge", spanMm: 20 }], { process: RESIN })))).toEqual(["info"]);
  });
});
