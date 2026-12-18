import { describe, expect, it } from "vitest";
import { contrast, ensureContrast, mix, parseHex, toCss, toHex } from "../src/index.js";

describe("colour conversion", () => {
  it("matches shadcn's notation for white and black", () => {
    expect(toCss(parseHex("#ffffff"))).toBe("oklch(1 0 0)");
    expect(toCss(parseHex("#000"))).toBe("oklch(0 0 0)");
  });

  it("round-trips hex through OKLCH", () => {
    for (const hex of ["#1e4e79", "#ff7a59", "#13aea6", "#0b1640"]) {
      expect(toHex(parseHex(hex))).toBe(hex);
    }
    expect(toHex(parseHex("#1e4e7980"))).toBe("#1e4e7980");
  });

  it("writes alpha as a percentage", () => {
    expect(toCss(parseHex("#ffffff80"))).toBe("oklch(1 0 0 / 50.2%)");
  });
});

describe("contrast", () => {
  it("follows WCAG", () => {
    expect(contrast(parseHex("#fff"), parseHex("#000"))).toBeCloseTo(21, 5);
    expect(contrast(parseHex("#777"), parseHex("#fff"))).toBeCloseTo(4.48, 2);
  });

  it("repairs a colour by changing lightness only", () => {
    const bg = parseHex("#ffffff");
    const pale = parseHex("#86c0ff");
    const fixed = ensureContrast(pale, bg, 4.5);
    expect(contrast(fixed, bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(fixed, bg)).toBeLessThan(4.6);
    expect(fixed.h).toBeCloseTo(pale.h, 0);
  });

  it("leaves passing colours alone", () => {
    const ink = parseHex("#0b1640");
    expect(ensureContrast(ink, parseHex("#fff"), 4.5)).toBe(ink);
  });

  it("mixes in OKLab", () => {
    const mid = mix(parseHex("#000"), parseHex("#fff"), 0.5);
    expect(mid.l).toBeCloseTo(0.5, 5);
    expect(mid.c).toBeCloseTo(0, 5);
  });
});
