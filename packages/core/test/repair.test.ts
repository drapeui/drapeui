import { describe, expect, it } from "vitest";
import { repairDesign, resolveDesign } from "../src/index.js";

const design = (body: string) => `---
version: alpha
name: Test
${body}
---

## Overview
letterSpacing: 0 in prose stays as it is.
`;

describe("repairDesign", () => {
  it("reads a bare 0 as a zero length", () => {
    const { content, repairs } = repairDesign(
      design(`colors:
  primary: "#123456"
typography:
  body:
    fontFamily: Inter
    letterSpacing: 0
  label:
    fontFamily: Inter
    letterSpacing: "0"
rounded:
  none: 0
  md: 8px
motion:
  base:
    delay: 0`),
    );
    expect(content).toContain("    letterSpacing: 0px\n  label:");
    expect(content).toContain("    letterSpacing: 0px\nrounded:");
    expect(content).toContain("  none: 0px\n");
    expect(content).toContain("    delay: 0ms");
    expect(content).toContain("letterSpacing: 0 in prose");
    expect(repairs.map((r) => r.message)).toEqual([
      "letterSpacing: 0 read as 0px",
      "letterSpacing: 0 read as 0px",
      "rounded.none: 0 read as 0px",
      "delay: 0 read as 0ms",
    ]);
  });

  it("quotes a description with a colon in it", () => {
    const { content, repairs } = repairDesign(
      design(`description: Calm and clear. The canvas is off-white: soft on the eyes.
colors:
  primary: "#123456"`),
    );
    expect(content).toContain(
      'description: "Calm and clear. The canvas is off-white: soft on the eyes."',
    );
    expect(repairs).toHaveLength(1);
  });

  it("leaves a valid file alone", () => {
    const file = design(`description: "Already: quoted"
colors:
  primary: "#123456"
typography:
  body:
    letterSpacing: 0.01em`);
    expect(repairDesign(file)).toEqual({ content: file, repairs: [] });
  });

  it("lets resolveDesign accept a file the linter would reject", () => {
    const resolved = resolveDesign(
      design(`colors:
  primary: "#123456"
  canvas: "#ffffff"
  ink: "#111111"
typography:
  body:
    fontFamily: Inter
    fontSize: 16px
    letterSpacing: 0
rounded:
  none: 0
components:
  card:
    rounded: "{rounded.none}"`),
    );
    expect(resolved.valid).toBe(true);
    expect(resolved.repairs).toHaveLength(2);
  });
});
