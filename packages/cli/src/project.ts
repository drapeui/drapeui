import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { CliError } from "./errors.js";

/** Where shadcn/ui projects usually keep their Tailwind stylesheet, most common first. */
const STYLESHEET_GUESSES = [
  "app/globals.css",
  "src/app/globals.css",
  "src/index.css",
  "src/styles/globals.css",
  "styles/globals.css",
  "src/app.css",
];

export interface Project {
  root: string;
  /** Absolute path of the Tailwind stylesheet drapeui writes to. */
  stylesheet: string;
  /** How the stylesheet was found, for the summary. */
  foundBy: "components.json" | "guess";
  /** Dependencies and devDependencies from package.json. */
  dependencies: Set<string>;
  /** The project's shadcn button component, if drapeui found it. */
  buttonFile: string | undefined;
}

export async function findProject(cwd: string): Promise<Project> {
  const root = resolve(cwd);
  const dependencies = await readDependencies(root);

  const fromConfig = await stylesheetFromComponentsJson(root);
  const stylesheet = fromConfig ?? STYLESHEET_GUESSES.map((p) => join(root, p)).find(existsSync);
  if (!stylesheet) {
    throw new CliError(
      `Couldn't find your Tailwind stylesheet in ${root}.\n` +
        "drapeui works with shadcn/ui projects. Run it from your project folder, or set up shadcn/ui first: npx shadcn@latest init",
    );
  }

  const css = await readFile(stylesheet, "utf8");
  if (!/@import\s+["']tailwindcss["']/.test(css)) {
    throw new CliError(
      /@tailwind\s+base/.test(css)
        ? `${stylesheet} uses Tailwind CSS v3. drapeui needs Tailwind v4: https://tailwindcss.com/docs/upgrade-guide`
        : `${stylesheet} doesn't import Tailwind CSS (expected @import "tailwindcss"). Is this the right file?`,
    );
  }

  return {
    root,
    stylesheet,
    foundBy: fromConfig ? "components.json" : "guess",
    dependencies,
    buttonFile: await findButton(root),
  };
}

/** shadcn's button.tsx, through components.json's `aliases.ui` or the usual folders. */
async function findButton(root: string): Promise<string | undefined> {
  const folders = ["components/ui", "src/components/ui"];
  const config = join(root, "components.json");
  if (existsSync(config)) {
    try {
      const ui = JSON.parse(await readFile(config, "utf8")).aliases?.ui;
      if (typeof ui === "string") {
        const path = ui.replace(/^[@~#]\//, "");
        folders.unshift(path, `src/${path}`);
      }
    } catch {
      // Already reported by stylesheetFromComponentsJson.
    }
  }
  return folders.map((f) => join(root, f, "button.tsx")).find(existsSync);
}

async function stylesheetFromComponentsJson(root: string): Promise<string | undefined> {
  const path = join(root, "components.json");
  if (!existsSync(path)) return undefined;
  let config: { tailwind?: { css?: unknown } };
  try {
    config = JSON.parse(await readFile(path, "utf8"));
  } catch {
    throw new CliError(`${path} isn't valid JSON.`);
  }
  const css = config.tailwind?.css;
  if (typeof css !== "string" || css === "") return undefined;
  const stylesheet = resolve(root, css);
  if (!existsSync(stylesheet)) {
    throw new CliError(`components.json points to ${css}, but that file doesn't exist.`);
  }
  return stylesheet;
}

async function readDependencies(root: string): Promise<Set<string>> {
  const path = join(root, "package.json");
  if (!existsSync(path)) return new Set();
  try {
    const pkg = JSON.parse(await readFile(path, "utf8"));
    return new Set([
      ...Object.keys(pkg.dependencies ?? {}),
      ...Object.keys(pkg.devDependencies ?? {}),
    ]);
  } catch {
    return new Set();
  }
}
