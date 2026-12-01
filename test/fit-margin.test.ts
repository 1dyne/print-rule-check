import { describe, expect, it } from "vitest";
import type { Fit, PrintPart } from "../src/index.js";
import { FDM, only, severities } from "./helpers.js";

const parts: PrintPart[] = [{ id: "a", features: [{ id: "pin", type: "pin", diameterMm: 3 }] }, { id: "b", features: [{ id: "hole", type: "hole", diameterMm: 3.4 }] }];
const run = (fit: Partial<Fit>, err?: number) =>
  only("fit-margin", { process: { ...FDM, toleranceMm: undefined, dimensionalErrorMm: err }, parts, fits: [{ id: "f", kind: "slip", hole: { part: "b", feature: "hole" }, shaft: { part: "a", feature: "pin" }, ...fit } as Fit] });

describe("fit-margin (assumption)", () => {
  it("passes a 0.4 mm slip fit at a stated ±0.1 mm", () => {
    expect(run({}, 0.1).findings).toEqual([]);
  });
  it("informs when a slip fit may be loose", () => {
    expect(severities(run({ hole: { part: "b", sizeMm: 3.6 } }, 0.15))).toEqual(["info"]);
  });
  it("warns that a press fit may crack", () => {
    expect(severities(run({ kind: "press", hole: { part: "b", sizeMm: 2.6 } }, 0.05))).toEqual(["warning"]);
  });
  it("uses the assumed default error when none is given, and says so", () => {
    const r = run({ hole: { part: "b", sizeMm: 3.3 } });
    expect(severities(r)).toEqual(["warning"]);
    expect(r.findings[0]!.evidence).toContain("±0.2mm(정해 주지 않아 안내서의 일반값을 썼어요)");
  });
});

describe("fit-margin default error", () => {
  it("uses Formlabs size bands for resin", async () => {
    const { checkPrint } = await import("../src/index.js");
    // 3 mm pin in 3.05 mm hole, resin: 1–30 mm band → ±0.02 mm → worst case 0.01 mm, no warning
    const r = checkPrint({ process: { kind: "resin" }, parts: [{ id: "a", features: [{ id: "pin", type: "pin", diameterMm: 3 }] }, { id: "b", features: [{ id: "hole", type: "hole", diameterMm: 3.05 }] }], fits: [{ id: "f", kind: "slip", hole: { part: "b", feature: "hole" }, shaft: { part: "a", feature: "pin" } }] });
    expect(r.findings.filter((x) => x.ruleId === "fit-margin")).toEqual([]);
  });
});
