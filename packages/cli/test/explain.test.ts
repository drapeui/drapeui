import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { describe, expect, it } from "vitest";
import { apply } from "../src/apply.js";
import { explain } from "../src/explain.js";

const harbor = resolve(import.meta.dirname, "../../core/test/fixtures/harbor.md");

function project() {
  const dir = mkdtempSync(join(tmpdir(), "drapeui-explain-"));
  mkdirSync(join(dir, "app"));
  for (const file of ["app/globals.css", "components.json", "package.json"]) {
    writeFileSync(
      join(dir, file),
      readFileSync(resolve(import.meta.dirname, "fixtures/next-app", file)),
    );
  }
  return dir;
}

describe("explain", () => {
  it("says where colours, radius, motion and fonts came from", async () => {
    const out = stripVTControlCharacters(
      explain(await apply(harbor, { cwd: project(), write: false })),
    );
    expect(out).toMatch(/Colours {3}\d+ from tokens · \d+ derived/);
    expect(out).toMatch(/--primary +from colors\.primary/);
    expect(out).toMatch(/--input +derived from border/);
    expect(out).toMatch(/Radius +0\.\d+rem from /);
    expect(out).toMatch(/Motion +calm preset/);
    expect(out).toMatch(/durationBase +from motion\.enter\.duration/);
    expect(out).toMatch(/sans +Nunito Sans/);
  });
});
