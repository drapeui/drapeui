import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  IMPORTS_END,
  IMPORTS_START,
  REGION_END,
  REGION_START,
  writeDrapeCss,
} from "../src/index.js";

const shadcn = readFileSync(
  resolve(import.meta.dirname, "fixtures/next-app/app/globals.css"),
  "utf8",
);
const drape = (css = ":root {\n  --background: red;\n}\n", imports: string[] = []) => ({
  css,
  imports,
  variables: ["background", "foreground", "primary", "radius"],
});
const count = (text: string, part: string) => text.split(part).length - 1;

describe("writeDrapeCss", () => {
  it("replaces shadcn's theme values and keeps the rest of the file", () => {
    const { content, removed } = writeDrapeCss(shadcn, drape());
    expect(removed).toBe(7);
    expect(content).not.toContain("oklch(0.145 0 0)");
    expect(content).not.toMatch(/^\.dark \{/m);
    // A custom variable in the same block survives.
    expect(content).toContain("--brand-glow: oklch(0.8 0.1 200);");
    expect(content).toContain("@theme inline {");
    expect(content).toContain("@apply bg-background text-foreground;");
    // The region takes the place of the theme blocks, before @layer base.
    expect(content.indexOf(REGION_START)).toBeLessThan(content.indexOf("@layer base"));
    expect(content.indexOf(REGION_START)).toBeGreaterThan(content.indexOf("--brand-glow"));
  });

  it("replaces its own region when run again", () => {
    const once = writeDrapeCss(
      shadcn,
      drape(":root {\n  --background: red;\n}\n", ['@import "a";']),
    ).content;
    const twice = writeDrapeCss(
      once,
      drape(":root {\n  --background: blue;\n}\n", ['@import "b";']),
    );
    expect(twice.replaced).toBe(true);
    expect(count(twice.content, REGION_START)).toBe(1);
    expect(count(twice.content, IMPORTS_START)).toBe(1);
    expect(twice.content).toContain("--background: blue;");
    expect(twice.content).not.toContain("--background: red;");
    expect(twice.content).toContain('@import "b";');
    expect(twice.content).not.toContain('@import "a";');
  });

  it("is stable: applying the same thing twice changes nothing", () => {
    const once = writeDrapeCss(shadcn, drape(undefined, ['@import "a";'])).content;
    expect(writeDrapeCss(once, drape(undefined, ['@import "a";'])).content).toBe(once);
  });

  it("puts font imports first, before Tailwind's own import", () => {
    const { content } = writeDrapeCss(
      shadcn,
      drape(undefined, ['@import "@fontsource-variable/inter";']),
    );
    const lines = content.split("\n");
    expect(lines[0]).toBe(IMPORTS_START);
    expect(lines[1]).toBe('@import "@fontsource-variable/inter";');
    expect(lines[2]).toBe(IMPORTS_END);
    expect(lines[3]).toBe('@import "tailwindcss";');
  });

  it("appends the region when there's no theme to replace", () => {
    const { content } = writeDrapeCss('@import "tailwindcss";\n\nbody { margin: 0; }\n', drape());
    expect(content.trimEnd().endsWith(REGION_END)).toBe(true);
    expect(content).toContain("body { margin: 0; }");
  });

  it("handles Windows line endings", () => {
    const { content } = writeDrapeCss(shadcn.replace(/\n/g, "\r\n"), drape());
    expect(content).not.toContain("\r");
    expect(count(content, REGION_START)).toBe(1);
  });
});
