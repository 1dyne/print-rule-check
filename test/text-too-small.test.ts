import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("text-too-small", () => {
  it("passes bold, deep text on top", () => {
    expect(only("text-too-small", input([{ id: "t", type: "text", mode: "engrave", strokeWidthMm: 1, depthMm: 0.6, face: "top" }])).findings).toEqual([]);
  });
  it("flags thin strokes, shallow depth and text on the bed face", () => {
    const r = only("text-too-small", input([{ id: "t", type: "text", mode: "emboss", strokeWidthMm: 0.5, depthMm: 0.2, face: "bottom" }]));
    expect(severities(r)).toEqual(["warning", "warning", "warning"]);
  });
  it("blocks strokes thinner than the nozzle", () => {
    expect(severities(only("text-too-small", input([{ id: "t", type: "text", mode: "engrave", strokeWidthMm: 0.3, depthMm: 1 }])))).toEqual(["blocked"]);
  });
});
