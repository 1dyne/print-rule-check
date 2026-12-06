// The load-cell stock scale housing, converted from an in-house design (housing plan + CAD source).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMesh, checkPrint, type PrintInput } from "../src/index.js";
import { boxMesh, toAsciiStl } from "./helpers.js";

const load = (f: string) => JSON.parse(readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8")) as PrintInput;
const final = checkPrint(load("load-cell-scale.json"));
const v0 = checkPrint(load("load-cell-scale-slot-v0.json"));
const ids = (r: typeof final, rule: string) => r.findings.filter((f) => f.ruleId === rule).flatMap((f) => f.affected[0]);

describe("load-cell scale example", () => {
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
  it("flags the screws that clamp PLA in the load cell's force path (the drift seen in one in-house build)", () => {
    expect(ids(final, "clamped-plastic-creep").sort()).toEqual(["body.m5-loadcell-1", "body.m5-loadcell-2", "pan.m4-loadcell-1", "pan.m4-loadcell-2"]);
  });
  it("reports what it could not check instead of guessing", () => {
    const skipped = final.skipped.map((s) => s.ruleId);
    expect(skipped).toContain("bed-size-exceeded");
    expect(skipped).toContain("layer-height-ratio");
  });
  it("generated STL meshes (box body, plates, blocks) are closed, consistently wound, single-shell meshes", () => {
    // Simple closed shapes built here, sized like the example's five printed parts (bounding boxes only).
    const sizes: Record<string, [number, number, number]> = { body: [88, 58, 21], brow: [88, 6, 10], pan: [80, 58, 2.4], pedestal: [20, 10, 6.8], usbcap: [13.3, 7.5, 4] };
    const parts = Object.entries(sizes).map(([id, [x, y, z]]) => ({ id, stlAscii: toAsciiStl(boxMesh(0, 0, 0, x, y, z)) }));
    const r = checkMesh({ process: { kind: "fdm", nozzleMm: 0.4, material: "PLA", supportsAllowed: false }, parts });
    expect(r.summary.blocked).toBe(0);
    for (const rule of ["mesh-not-watertight", "mesh-inconsistent-normals", "mesh-tiny-shells", "mesh-unreadable"]) expect(r.findings.filter((f) => f.ruleId === rule)).toEqual([]);
    expect(r.findings.filter((f) => f.ruleId === "mesh-volume-estimate")).toHaveLength(5);
  });
});
