import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveDesign } from "../src/index.js";

const fixture = (name: string) =>
  readFileSync(resolve(import.meta.dirname, "fixtures", name), "utf8");

describe("resolveDesign", () => {
  it("resolves tokens into typed values", () => {
    const design = resolveDesign(fixture("harbor.md"));

    expect(design.valid).toBe(true);
    expect(design.name).toBe("Harbor");
    expect(design.system.colors.get("primary")?.hex.toLowerCase()).toBe("#1e4e79");
    expect(design.system.rounded.get("md")).toMatchObject({ value: 12, unit: "px" });
    expect(design.system.typography.get("body-md")?.fontFamily).toBe("Nunito Sans");
    expect(design.system.motion?.get("enter")).toMatchObject({ duration: "240ms" });
  });

  it("follows token references inside components", () => {
    const design = resolveDesign(fixture("harbor.md"));
    const button = design.system.components.get("button-primary");
    expect(button?.unresolvedRefs).toEqual([]);
    expect(button?.properties.get("backgroundColor")).toMatchObject({ type: "color" });
  });

  it("keeps the linter's findings and marks broken files invalid", () => {
    const design = resolveDesign(fixture("broken-ref.md"));
    expect(design.valid).toBe(false);
    expect(design.summary.errors).toBeGreaterThan(0);
    expect(design.findings.some((f) => f.severity === "error")).toBe(true);
  });
});

describe("resolveDesign on unreadable token blocks", () => {
  it("treats broken YAML as an error instead of an empty design", () => {
    const design = resolveDesign(
      '---\nname: Bad\ndescription: Calm: quiet: and broken\ncolors:\n  primary: "#112233"\n---\n\n## Overview\n\nx\n',
    );
    expect(design.valid).toBe(false);
    expect(design.findings[0]).toMatchObject({ severity: "error", rule: "drapeui/no-colors" });
    expect(design.findings[0]?.message).toMatch(/couldn't be read.*line \d+/);
  });

  it("explains a file with no token block at all", () => {
    const design = resolveDesign("# Just prose\n\n## Overview\n\nNo tokens here.\n");
    expect(design.valid).toBe(false);
    expect(design.findings[0]?.message).toMatch(/couldn't be read|No colour tokens/);
  });
});
