// The Samantha stock scale housing, converted from the Dalgrak seed and sam_housing.scad.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMesh, checkPrint, type PrintInput } from "../src/index.js";

const load = (f: string) => JSON.parse(readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8")) as PrintInput;
const final = checkPrint(load("sam-scale.json"));
const v0 = checkPrint(load("sam-scale-slot-v0.json"));
const ids = (r: typeof final, rule: string) => r.findings.filter((f) => f.ruleId === rule).flatMap((f) => f.affected[0]);

describe("Samantha scale example", () => {
  it("runs and has nothing blocked", () => {
    expect(final.summary.blocked).toBe(0);
    expect(final.findings.length).toBe(final.summary.warning + final.summary.info);
  });
  it("questions the first design's slot-fit pedestal, and not the taped one", () => {
    expect(ids(v0, "fit-clearance")).toContain("pedestal-under-board");
    expect(ids(v0, "fit-retention")).toContain("pedestal-under-board");
    expect(ids(final, "fit-clearance")).not.toContain("pedestal-under-board");
    const f = v0.findings.find((x) => x.ruleId === "fit-clearance" && x.affected[0] === "pedestal-under-board")!;
    expect(f.message).toContain("틈이 0");
    expect(f.message).toContain("보드 밑에 밀어 넣는 받침대");
  });
  it("flags the screws that clamp PLA in the load cell's force path (the drift seen on 2026-11-28)", () => {
    expect(ids(final, "clamped-plastic-creep").sort()).toEqual(["body.m5-loadcell-1", "body.m5-loadcell-2", "pan.m4-loadcell-1", "pan.m4-loadcell-2"]);
  });
  it("reports what it could not check instead of guessing", () => {
    const skipped = final.skipped.map((s) => s.ruleId);
    expect(skipped).toContain("bed-size-exceeded");
    expect(skipped).toContain("layer-height-ratio");
  });
  it("the real STL files are closed, consistently wound, single-shell meshes", () => {
    const dir = new URL("../examples/sam-stl/", import.meta.url);
    const parts = readdirSync(dir).map((f) => ({ id: f, stlAscii: readFileSync(new URL(f, dir), "latin1") }));
    const r = checkMesh({ process: { kind: "fdm", nozzleMm: 0.4, material: "PLA", supportsAllowed: false }, parts });
    expect(r.summary.blocked).toBe(0);
    for (const rule of ["mesh-not-watertight", "mesh-inconsistent-normals", "mesh-tiny-shells", "mesh-unreadable"]) expect(r.findings.filter((f) => f.ruleId === rule)).toEqual([]);
    expect(r.findings.filter((f) => f.ruleId === "mesh-volume-estimate")).toHaveLength(5);
  });
});
