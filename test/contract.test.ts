// Contract-level checks: RULES metadata, one test file per rule, locales, options, JSON-serialisable output.
import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkPrint, RULES } from "../src/index.js";
import { en } from "../src/messages/en.js";
import { ko } from "../src/messages/ko.js";
import { input } from "./helpers.js";

describe("contract", () => {
  it("every rule has a unique kebab-case id, a source or assumption, and a threshold", () => {
    const ids = RULES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of RULES) {
      expect(r.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(r.source !== null || r.assumption).toBe(true);
      if (r.assumption) expect(r.verifyAgainst ?? r.source).toBeTruthy();
      expect(r.threshold.length).toBeGreaterThan(10);
    }
  });
  it("there is one rule file and one test file per rule", () => {
    const files = readdirSync(new URL("../src/rules/", import.meta.url)).map((f) => f.replace(/\.ts$/, "")).sort();
    expect(files).toEqual(RULES.map((r) => r.id).sort());
    for (const r of RULES) expect(existsSync(new URL(`./${r.id}.test.ts`, import.meta.url))).toBe(true);
  });
  it("ko and en have the same message keys", () => {
    const keys = (o: object) => Object.entries(o).flatMap(([k, v]) => (typeof v === "function" ? [k] : Object.keys(v).map((s) => `${k}.${s}`))).sort();
    expect(keys(en)).toEqual(keys(ko));
  });
  const thin = input([{ id: "w", type: "wall", thicknessMm: 0.3 }]);
  it("defaults to Korean and switches to English", () => {
    expect(checkPrint(thin).findings[0]!.message).toMatch(/[가-힣]/);
    expect(checkPrint(thin, { locale: "en" }).findings[0]!.message).toMatch(/^The wall/);
  });
  it("honours disable and counts the summary", () => {
    const r = checkPrint(thin);
    expect(r.summary).toEqual({ blocked: 1, warning: 0, info: 0 });
    expect(checkPrint(thin, { disable: ["wall-too-thin"] }).findings).toEqual([]);
  });
  it("output is JSON-serialisable and deterministic", () => {
    const a = checkPrint(thin), b = checkPrint(JSON.parse(JSON.stringify(thin)));
    expect(JSON.parse(JSON.stringify(a))).toEqual(b);
  });
});
