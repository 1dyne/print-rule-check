// skipped entries: plain-language why, machine-readable needs, one entry per shared missing value.
import { describe, expect, it } from "vitest";
import { checkMesh, checkPrint } from "../src/index.js";
import { boxMesh, FDM, input } from "./helpers.js";

describe("skipped", () => {
  const parts = ["a", "b", "c"].map((id) => ({ id, name: `부품 ${id}`, sizeMm: [10, 10, 10] as [number, number, number] }));
  it("merges a missing process value across parts into one entry", () => {
    const r = checkPrint({ process: { ...FDM, bedMm: undefined }, parts });
    const s = r.skipped.filter((x) => x.ruleId === "bed-size-exceeded");
    expect(s).toHaveLength(1);
    expect(s[0]!.needs).toEqual(["process.bedMm"]);
    expect(s[0]!.affected).toEqual(["a", "b", "c"]);
    expect(s[0]!.why).toBe("다음을 알려 주시면 확인할 수 있어요: 프린터가 뽑을 수 있는 크기(가로×세로×높이 mm) (대상: 부품 a, 부품 b, 부품 c)");
  });
  it("says in English what to provide", () => {
    const r = checkPrint({ process: { ...FDM, nozzleMm: undefined }, parts: [{ id: "p", features: [{ id: "w", type: "wall", thicknessMm: 1 }] }] }, { locale: "en" });
    const s = r.skipped.find((x) => x.ruleId === "wall-too-thin")!;
    expect(s.why).toBe("Tell me the printer's nozzle diameter (mm, often 0.4) to check this (for: p wall).");
    expect(s.needs).toEqual(["process.nozzleMm"]);
  });
  it("keeps exact paths for per-feature needs", () => {
    const r = checkPrint(input([{ id: "w1", type: "wall" }, { id: "w2", type: "wall" }]));
    const s = r.skipped.filter((x) => x.ruleId === "wall-too-thin");
    expect(s).toHaveLength(1);
    expect(s[0]!.needs).toEqual(["p.w1.thicknessMm", "p.w2.thicknessMm"]);
  });
  it("explains a non-field reason without needs", () => {
    const m = boxMesh(0, 0, 0, 10, 10, 10);
    const r = checkMesh({ process: FDM, parts: [{ id: "x", name: "뚜껑", mesh: { positions: m.positions, indices: m.indices.slice(3) } }] });
    const s = r.skipped.find((x) => x.ruleId === "mesh-volume-estimate")!;
    expect(s.needs).toEqual([]);
    expect(s.why).toContain("메시가 닫혀 있지 않아서");
  });
});
