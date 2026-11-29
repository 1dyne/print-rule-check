import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

describe("bed-size-exceeded", () => {
  it("passes when the part fits", () => {
    expect(only("bed-size-exceeded", input([], { part: { sizeMm: [100, 100, 50] } })).findings).toEqual([]);
  });
  it("blocks a part taller than the build volume", () => {
    const r = only("bed-size-exceeded", input([], { part: { sizeMm: [100, 100, 300] } }));
    expect(severities(r)).toEqual(["blocked"]);
    expect(r.findings[0]!.message).toContain("뽑을 수 있는 크기");
  });
  it("says info when it fits only rotated", () => {
    expect(severities(only("bed-size-exceeded", input([], { part: { sizeMm: [200, 240, 50] } })))).toEqual(["info"]);
  });
  it("skips when the bed is unknown", () => {
    const r = only("bed-size-exceeded", input([], { process: { bedMm: undefined } }));
    expect(r.findings).toEqual([]);
    expect(r.skipped[0]!.needs).toEqual(["process.bedMm"]);
    expect(r.skipped[0]!.why).toContain("프린터가 뽑을 수 있는 크기");
  });
});
