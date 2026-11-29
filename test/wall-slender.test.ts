import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("wall-slender", () => {
  it("passes a braced wall and a stocky free-standing wall", () => {
    expect(only("wall-slender", input([{ id: "w", type: "wall", thicknessMm: 1, heightMm: 30, freeStanding: false }])).findings).toEqual([]);
    expect(only("wall-slender", input([{ id: "w", type: "wall", thicknessMm: 2, heightMm: 15, freeStanding: true }])).findings).toEqual([]);
  });
  it("warns on a tall thin free-standing wall", () => {
    expect(severities(only("wall-slender", input([{ id: "w", type: "wall", thicknessMm: 1, heightMm: 25, freeStanding: true }])))).toEqual(["warning"]);
  });
  it("skips when freeStanding is unknown", () => {
    expect(only("wall-slender", input([{ id: "w", type: "wall", thicknessMm: 1, heightMm: 25 }])).skipped[0]!.needs).toEqual(["p.w.freeStanding"]);
  });
});
