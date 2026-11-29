import { describe, expect, it } from "vitest";
import type { Fit, PrintPart } from "../src/index.js";
import { FDM, only, severities } from "./helpers.js";

const parts: PrintPart[] = [
  { id: "lid", name: "뚜껑", features: [{ id: "pin", type: "pin", diameterMm: 3, name: "고정 핀" }] },
  { id: "box", name: "상자", features: [{ id: "hole", type: "hole", diameterMm: 3.4, axis: "vertical" }] }
];
const run = (fit: Partial<Fit>, err: number | null = 0.1) =>
  only("fit-clearance", { process: { ...FDM, toleranceMm: undefined, dimensionalErrorMm: err ?? undefined }, parts, fits: [{ id: "f", kind: "slip", hole: { part: "box", feature: "hole" }, shaft: { part: "lid", feature: "pin" }, ...fit } as Fit] });

describe("fit-clearance (arithmetic, no assumption)", () => {
  it("passes a 0.4 mm slip fit at a stated ±0.1 mm", () => {
    expect(run({}).findings).toEqual([]);
  });
  it("warns when the worst case with the stated error can interfere", () => {
    const r = run({}, 0.25);
    expect(severities(r)).toEqual(["warning"]);
    expect(r.findings[0]!.evidence).toContain("-0.1");
    expect(r.findings[0]!.evidence).not.toContain("가정");
  });
  it("blocks negative nominal clearance and warns on line-to-line", () => {
    expect(severities(run({ hole: { part: "box", sizeMm: 2.9 } }))).toEqual(["blocked"]);
    const z = run({ kind: "slot", hole: { part: "box", sizeMm: 3 } });
    expect(severities(z)).toEqual(["warning"]);
    expect(z.findings[0]!.message).toContain("틈이 0");
  });
  it("uses the designed clearance when sizes are missing", () => {
    expect(severities(run({ hole: { part: "box" }, shaft: { part: "lid" }, designClearanceMm: -0.2 }))).toEqual(["blocked"]);
  });
  it("press fits: no grip and uncertain; good interference passes", () => {
    expect(severities(run({ kind: "press" }))).toEqual(["warning"]);
    expect(severities(run({ kind: "press", hole: { part: "box", sizeMm: 2.9 } }, 0.1))).toEqual(["warning"]);
    expect(run({ kind: "press", hole: { part: "box", sizeMm: 2.85 } }, 0.05).findings).toEqual([]);
  });
  it("names the parts in the message, not the ids", () => {
    const r = run({}, 0.25);
    expect(r.findings[0]!.message).toContain("상자의 구멍에 끼우는 뚜껑의 고정 핀");
    expect(r.findings[0]!.affected).toEqual(["f", "box.hole", "lid.pin"]);
  });
  it("skips only the worst-case part without a stated error, and reports unknown refs", () => {
    const r = run({}, null);
    expect(r.findings).toEqual([]);
    expect(r.skipped[0]!.needs).toEqual(["process.dimensionalErrorMm"]);
    expect(severities(run({ hole: { part: "box", sizeMm: 2.9 } }, null))).toEqual(["blocked"]);
    expect(only("fit-clearance", { process: FDM, parts, fits: [{ id: "f", kind: "slip", hole: { part: "nope" }, shaft: { part: "lid", feature: "pin" } }] }).skipped[0]!.why).toContain("nope");
  });
});
