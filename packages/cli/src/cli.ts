#!/usr/bin/env node
import { parseArgs, styleText } from "node:util";
import { DrapeError, type FontLoader } from "@drapeui/core";
import pkg from "../package.json" with { type: "json" };
import { apply, InvalidDesignError } from "./apply.js";
import { CliError } from "./errors.js";
import { summarize } from "./output.js";

const HELP = `${styleText("bold", "drapeui")} ${pkg.version} · Drape any design over your app.

Usage
  drapeui apply <design>     Apply a gallery design, a DESIGN.md file or an https URL

Options
  --fonts <loader>   auto (default), fontsource, google or none
  --cwd <dir>        Project folder (default: current folder)
  -h, --help         Show this help
  -v, --version      Show the version

Examples
  drapeui apply harbor
  drapeui apply ./DESIGN.md
  drapeui apply https://example.com/DESIGN.md --fonts google
`;

const LOADERS = ["auto", "fontsource", "google", "none"];

export async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      fonts: { type: "string" },
      cwd: { type: "string" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });

  if (values.version) {
    console.log(pkg.version);
    return 0;
  }
  const [command, design] = positionals;
  if (values.help || !command) {
    console.log(HELP);
    return values.help ? 0 : 1;
  }
  if (command !== "apply")
    throw new CliError(`Unknown command "${command}". Run drapeui --help to see what's available.`);
  if (!design) throw new CliError("Which design? Try: drapeui apply harbor");
  if (values.fonts && !LOADERS.includes(values.fonts)) {
    throw new CliError(`--fonts takes ${LOADERS.join(", ")}.`);
  }

  const result = await apply(design, {
    ...(values.cwd ? { cwd: values.cwd } : {}),
    ...(values.fonts ? { fonts: values.fonts as FontLoader | "auto" } : {}),
  });
  console.log(summarize(result));
  return 0;
}

function report(error: unknown): number {
  if (error instanceof InvalidDesignError) {
    console.error(styleText("red", `✗ ${error.message}`));
    for (const f of error.findings.slice(0, 8)) {
      console.error(
        `  ${f.path ? styleText("dim", `${f.path}  `) : ""}${f.message.split("\n")[0]}`,
      );
    }
    if (error.findings.length > 8)
      console.error(styleText("dim", `  …and ${error.findings.length - 8} more`));
    console.error("\nFix these in the DESIGN.md and run drapeui apply again.");
    return 1;
  }
  if (error instanceof CliError || error instanceof DrapeError) {
    console.error(styleText("red", `✗ ${error.message}`));
    return 1;
  }
  if (
    error instanceof TypeError &&
    "code" in error &&
    String(error.code).startsWith("ERR_PARSE_ARGS")
  ) {
    console.error(styleText("red", `✗ ${error.message}`));
    return 1;
  }
  console.error(error);
  console.error(
    "\nThat's a bug in drapeui. Please report it: https://github.com/drapeui/drapeui/issues/new",
  );
  return 1;
}

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    process.exitCode = report(error);
  },
);
