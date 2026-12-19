import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  detectPackageManager,
  installArgs,
  installCommand,
  installPackages,
} from "../src/install.js";

function folder(lockfile?: string) {
  const dir = mkdtempSync(join(tmpdir(), "drapeui-pm-"));
  if (lockfile) writeFileSync(join(dir, lockfile), "");
  return dir;
}

describe("detectPackageManager", () => {
  it.each([
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["bun.lock", "bun"],
    ["bun.lockb", "bun"],
    ["package-lock.json", "npm"],
  ])("reads %s as %s", (lockfile, manager) => {
    expect(detectPackageManager(folder(lockfile))).toBe(manager);
  });

  it("falls back to npm with no lockfile", () => {
    expect(detectPackageManager(folder())).toBe("npm");
  });
});

describe("installCommand", () => {
  it("uses add for pnpm, yarn and bun, install for npm", () => {
    expect(installArgs("npm", ["a"])).toEqual(["install", "a"]);
    expect(installArgs("pnpm", ["a"])).toEqual(["add", "a"]);
    expect(installCommand(folder("yarn.lock"), ["@fontsource/inter", "b"])).toBe(
      "yarn add @fontsource/inter b",
    );
  });
});

describe("installPackages", () => {
  it("refuses anything that isn't a package name", () => {
    expect(installPackages(folder(), ["@fontsource/inter && echo hi"])).toBe(false);
  });

  it("has nothing to do with no packages", () => {
    expect(installPackages(folder(), [])).toBe(true);
  });
});
