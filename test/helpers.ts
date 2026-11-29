import { checkMesh, checkPrint, type CheckOptions, type CheckResult, type Feature, type Fit, type IndexedMesh, type MeshInput, type PrintInput, type PrintPart, type ProcessSpec } from "../src/index.js";

export const FDM: ProcessSpec = { kind: "fdm", nozzleMm: 0.4, layerHeightMm: 0.2, material: "PLA", bedMm: [250, 210, 210], supportsAllowed: false, toleranceMm: 0.15 };
export const RESIN: ProcessSpec = { kind: "resin", layerHeightMm: 0.05, material: "resin-standard", bedMm: [145, 145, 185], supportsAllowed: true, toleranceMm: 0.05 };

export function part(features: Feature[], extra: Partial<PrintPart> = {}): PrintPart {
  return { id: "p", sizeMm: [50, 40, 20], features, ...extra };
}
export function input(features: Feature[], opts: { process?: Partial<ProcessSpec>; part?: Partial<PrintPart>; parts?: PrintPart[]; fits?: Fit[] } = {}): PrintInput {
  const process = { ...FDM, ...opts.process } as ProcessSpec;
  const r: PrintInput = { process, parts: opts.parts ?? [part(features, opts.part)] };
  if (opts.fits) r.fits = opts.fits;
  return r;
}
/** Run checkPrint with only one rule enabled */
export function only(ruleId: string, inp: PrintInput, options: CheckOptions = {}): CheckResult {
  const r = checkPrint(inp, options);
  return { ...r, findings: r.findings.filter((f) => f.ruleId === ruleId), skipped: r.skipped.filter((s) => s.ruleId === ruleId) };
}
export function onlyMesh(ruleId: string, inp: MeshInput, options: CheckOptions = {}): CheckResult {
  const r = checkMesh(inp, options);
  return { ...r, findings: r.findings.filter((f) => f.ruleId === ruleId), skipped: r.skipped.filter((s) => s.ruleId === ruleId) };
}
export function severities(r: CheckResult): string[] {
  return r.findings.map((f) => f.severity);
}

/** Closed, outward-wound axis-aligned box */
export function boxMesh(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, base: IndexedMesh = { positions: [], indices: [] }): IndexedMesh {
  const o = base.positions.length / 3;
  const P = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]
  ];
  const F = [
    [0, 2, 1], [0, 3, 2], // bottom (-z)
    [4, 5, 6], [4, 6, 7], // top
    [0, 1, 5], [0, 5, 4], // -y
    [2, 3, 7], [2, 7, 6], // +y
    [0, 4, 7], [0, 7, 3], // -x
    [1, 2, 6], [1, 6, 5]  // +x
  ];
  return { positions: [...base.positions, ...P.flat()], indices: [...base.indices, ...F.flat().map((i) => i + o)] };
}

/** Binary STL bytes for a mesh (test-only encoder) */
export function toBinaryStl(m: IndexedMesh): Uint8Array {
  const n = m.indices.length / 3;
  const buf = new ArrayBuffer(84 + n * 50), dv = new DataView(buf);
  dv.setUint32(80, n, true);
  for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) {
    const i = m.indices[t * 3 + k]!;
    for (let c = 0; c < 3; c++) dv.setFloat32(84 + t * 50 + 12 + k * 12 + c * 4, m.positions[i * 3 + c]!, true);
  }
  return new Uint8Array(buf);
}
export function toAsciiStl(m: IndexedMesh): string {
  const lines = ["solid t"];
  for (let t = 0; t < m.indices.length / 3; t++) {
    lines.push("facet normal 0 0 0", " outer loop");
    for (let k = 0; k < 3; k++) { const i = m.indices[t * 3 + k]!; lines.push(`  vertex ${m.positions[i * 3]} ${m.positions[i * 3 + 1]} ${m.positions[i * 3 + 2]}`); }
    lines.push(" endloop", "endfacet");
  }
  lines.push("endsolid t");
  return lines.join("\n");
}
export function toBase64(bytes: Uint8Array): string {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let s = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]!, b = bytes[i + 1] ?? 0, c = bytes[i + 2] ?? 0, n = (a << 16) | (b << 8) | c;
    s += A[(n >> 18) & 63]! + A[(n >> 12) & 63]! + (i + 1 < bytes.length ? A[(n >> 6) & 63]! : "=") + (i + 2 < bytes.length ? A[n & 63]! : "=");
  }
  return s;
}
