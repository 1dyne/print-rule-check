import { describe, expect, it } from "vitest";
import type { Fit, PrintPart } from "../src/index.js";
import { FDM, only, severities } from "./helpers.js";

const parts: PrintPart[] = [
  { id: "lid", features: [{ id: "pin", type: "pin", diameterMm: 3 }] },
  { id: "box", features: [{ id: "hole", type: "hole", diameterMm: 3.4, axis: "vertical" }] }
];
const run = (fit: Partial<Fit>, tol = 0.1) => only("fit-clearance", { process: { ...FDM, toleranceMm: tol }, parts, fits: [{ id: "f", kind: "slip", hole: { part: "box", feature: "hole" }, shaft: { part: "lid", feature: "pin" }, ...fit } as Fit] });

describe("fit-clearance", () => {
  it("passes a 0.4 mm slip fit at ±0.1 mm", () => {
    expect(run({}).findings).toEqual([]);
  });
  it("warns when the worst case can interfere, with the worst-case range in evidence", () => {
    const r = run({}, 0.25);
    expect(severities(r)).toEqual(["warning"]);
    expect(r.findings[0]!.evidence).toContain("-0.1");
  });
  it("blocks a slip fit with negative nominal clearance", () => {
    expect(severities(run({ hole: { part: "box", sizeMm: 2.9 } }))).toEqual(["blocked"]);
  });
  it("informs when a slip fit may be loose", () => {
    expect(severities(run({ hole: { part: "box", sizeMm: 3.6 } }, 0.15))).toEqual(["info"]);
  });
  it("press fits: no grip, uncertain, too tight, and good", () => {
    expect(severities(run({ kind: "press" }))).toEqual(["warning"]);
    expect(severities(run({ kind: "press", hole: { part: "box", sizeMm: 2.9 } }, 0.1))).toEqual(["warning"]); // -0.1 ± 0.2 crosses 0
    expect(severities(run({ kind: "press", hole: { part: "box", sizeMm: 2.6 } }, 0.05))).toEqual(["warning"]); // interference up to 0.5
    expect(run({ kind: "press", hole: { part: "box", sizeMm: 2.85 } }, 0.05).findings).toEqual([]);
  });
  it("skips without tolerance and reports unknown refs", () => {
    expect(only("fit-clearance", { process: { ...FDM, toleranceMm: undefined }, parts, fits: [{ id: "f", kind: "slip", hole: { part: "box", feature: "hole" }, shaft: { part: "lid", feature: "pin" } }] }).skipped[0]!.why).toContain("toleranceMm");
    expect(only("fit-clearance", { process: FDM, parts, fits: [{ id: "f", kind: "slip", hole: { part: "nope" }, shaft: { part: "lid", feature: "pin" } }] }).skipped[0]!.why).toContain("nope");
  });
});

describe("fit-clearance: zero clearance", () => {
  it("has its own message for a line-to-line slide fit", () => {
    const r = run({ kind: "slot", hole: { part: "box", sizeMm: 3 } }, 0.1);
    expect(severities(r)).toEqual(["warning"]);
    expect(r.findings[0]!.message).toContain("틈이 0");
  });
});
