import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

export type PackageManager = "pnpm" | "yarn" | "bun" | "npm";

/** The project's package manager, judged by its lockfile. Falls back to npm. */
export function detectPackageManager(root: string): PackageManager {
  if (existsSync(join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(root, "yarn.lock"))) return "yarn";
  if (existsSync(join(root, "bun.lock")) || existsSync(join(root, "bun.lockb"))) return "bun";
  return "npm";
}

/** `pnpm add a b`, `npm install a b` … as an argument list. */
export function installArgs(manager: PackageManager, packages: string[]): string[] {
  return [manager === "npm" ? "install" : "add", ...packages];
}

/** The install command for the project's package manager, ready to print. */
export function installCommand(root: string, packages: string[]): string {
  const manager = detectPackageManager(root);
  return [manager, ...installArgs(manager, packages)].join(" ");
}

/** npm package names only: nothing a shell would read as a command. */
const PACKAGE_NAME = /^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/;

/** Install packages with the project's own package manager. Returns true when it succeeded. */
export function installPackages(root: string, packages: string[]): boolean {
  if (packages.length === 0) return true;
  if (!packages.every((p) => PACKAGE_NAME.test(p))) return false;
  const manager = detectPackageManager(root);
  const args = installArgs(manager, packages);
  // Package managers are .cmd shims on Windows, which only run through a shell.
  const result =
    process.platform === "win32"
      ? spawnSync([manager, ...args].join(" "), { cwd: root, stdio: "inherit", shell: true })
      : spawnSync(manager, args, { cwd: root, stdio: "inherit" });
  return result.status === 0;
}
