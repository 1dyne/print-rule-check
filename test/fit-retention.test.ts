import { describe, expect, it } from "vitest";
import type { Fit } from "../src/index.js";
import { FDM, only, severities } from "./helpers.js";

const fit = (retention: Fit["retention"]): Fit => ({ id: "f", kind: "slot", hole: { part: "a", sizeMm: 6.8 }, shaft: { part: "b", sizeMm: 6.8 }, retention });
const run = (r: Fit["retention"]) => only("fit-retention", { process: FDM, parts: [{ id: "a" }, { id: "b" }], fits: [fit(r)] });

describe("fit-retention", () => {
  it("passes a slot fit held by tape or a screw", () => {
    expect(run("tape").findings).toEqual([]);
    expect(run("screw").findings).toEqual([]);
  });
  it("warns on a slot fit held by nothing or friction", () => {
    expect(severities(run("none"))).toEqual(["warning"]);
    expect(severities(run("friction"))).toEqual(["warning"]);
  });
  it("skips when retention is not stated", () => {
    expect(run(undefined).skipped).toHaveLength(1);
  });
});
