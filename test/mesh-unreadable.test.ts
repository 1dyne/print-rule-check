import { describe, expect, it } from "vitest";
import { parseStl } from "../src/index.js";
import { boxMesh, FDM, onlyMesh, severities, toAsciiStl, toBase64, toBinaryStl } from "./helpers.js";

describe("mesh-unreadable", () => {
  it("reads binary (base64) and ASCII STL", () => {
    const cube = boxMesh(0, 0, 0, 10, 10, 10);
    expect(onlyMesh("mesh-unreadable", { process: FDM, parts: [{ id: "b", stlBase64: toBase64(toBinaryStl(cube)) }, { id: "a", stlAscii: toAsciiStl(cube) }] }).findings).toEqual([]);
    const r = parseStl(toBinaryStl(cube));
    expect(r.ok && r.mesh.positions.length / 3).toBe(8);
  });
  it("blocks a truncated or empty file", () => {
    const bytes = toBinaryStl(boxMesh(0, 0, 0, 10, 10, 10)).subarray(0, 300);
    expect(severities(onlyMesh("mesh-unreadable", { process: FDM, parts: [{ id: "x", stlBase64: toBase64(bytes) }, { id: "y", stlAscii: "solid nothing\nendsolid" }] }))).toEqual(["blocked", "blocked"]);
  });
});
