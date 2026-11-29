import { describe, expect, it } from "vitest";
import { j } from "../src/messages/josa.js";

describe("Korean particles", () => {
  it("picks the particle from the last syllable", () => {
    expect(j("벽", "이가")).toBe("벽이");
    expect(j("나사 자리", "이가")).toBe("나사 자리가");
    expect(j("핀 1", "을를")).toBe("핀 1을");
    expect(j("핀 2", "을를")).toBe("핀 2를");
    expect(j("구멍(2.7mm)", "은는")).toBe("구멍(2.7mm)은");
    expect(j("레일", "으로로")).toBe("레일로");
    expect(j("판", "으로로")).toBe("판으로");
  });
});
