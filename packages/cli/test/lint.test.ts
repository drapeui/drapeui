import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { resolveDesign } from "@drapeui/core";
import { describe, expect, it } from "vitest";
import { formatLint } from "../src/lint.js";

const fixture = (name: string) =>
  readFileSync(resolve(import.meta.dirname, "../../core/test/fixtures", name), "utf8");

describe("formatLint", () => {
  it("puts errors first, with the token path", () => {
    const out = stripVTControlCharacters(
      formatLint(resolveDesign(fixture("broken-ref.md")), "broken-ref.md"),
    );
    const lines = out.split("\n");
    expect(lines[0]).toMatch(/can't be applied yet · 1 error/);
    expect(out).toMatch(/✗ components\.button-primary {2}Reference \{colors\.does-not-exist\}/);
    expect(out.indexOf("✗ components")).toBeLessThan(out.indexOf("! "));
  });

  it("says a valid design can be applied", () => {
    const out = stripVTControlCharacters(
      formatLint(resolveDesign(fixture("harbor.md")), "harbor.md"),
    );
    expect(out.split("\n")[0]).toMatch(/✓ Harbor \(harbor\.md\) can be applied · 0 errors/);
  });
});
