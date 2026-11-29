import { describe, expect, it } from "vitest";
import { input, only, severities } from "./helpers.js";

const usb = { name: "USB-C", widthMm: 12.5, heightMm: 6.5 };

describe("connector-opening", () => {
  it("passes an opening with room around the overmold", () => {
    expect(only("connector-opening", input([{ id: "o", type: "opening", widthMm: 14, heightMm: 8, connector: usb }])).findings).toEqual([]);
  });
  it("blocks an opening smaller than the plug and warns when tight", () => {
    expect(severities(only("connector-opening", input([{ id: "o", type: "opening", widthMm: 9, heightMm: 3.5, connector: usb }])))).toEqual(["blocked", "blocked"]);
    expect(severities(only("connector-opening", input([{ id: "o", type: "opening", widthMm: 13, heightMm: 8, connector: usb }])))).toEqual(["warning"]);
  });
  it("ignores height for a U-notch open at the top", () => {
    expect(only("connector-opening", input([{ id: "o", type: "opening", widthMm: 14, openTop: true, connector: { widthMm: 12.5 } }])).findings).toEqual([]);
  });
  it("skips when the plug size is unknown", () => {
    expect(only("connector-opening", input([{ id: "o", type: "opening", widthMm: 14, heightMm: 8 }])).skipped[0]!.needs).toEqual(["p.o.connector.widthMm", "p.o.connector.heightMm"]);
  });
});
