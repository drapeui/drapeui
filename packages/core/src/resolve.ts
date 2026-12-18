import {
  type DesignSystemState,
  type Finding,
  type LintReport,
  lint,
} from "@google/design.md/linter";
import { DrapeError } from "./errors.js";
import { type Repair, repairDesign } from "./repair.js";

export type { DesignSystemState, Finding };

export interface ResolvedDesign {
  name: string | undefined;
  description: string | undefined;
  /** Every token resolved to a typed value, straight from the DESIGN.md reference implementation. */
  system: DesignSystemState;
  findings: Finding[];
  summary: LintReport["summary"];
  /** `false` when the file has errors that would make the applied theme wrong. */
  valid: boolean;
  /** The prose sections (`## Overview`, `## Motion` …), used to read the design's character. */
  sections: Array<{ heading: string; content: string }>;
  /** Small mistakes drapeui fixed before reading the file, such as `letterSpacing: 0`. */
  repairs: Repair[];
}

export interface ResolveOptions {
  /** Path of the file on disk, used to resolve `@` references next to it. */
  filePath?: string;
}

/** Parse and validate a DESIGN.md with `@google/design.md`, keeping its findings. */
export function resolveDesign(source: string, options: ResolveOptions = {}): ResolvedDesign {
  const { content, repairs } = repairDesign(source);
  let report: LintReport;
  try {
    report = lint(content, options.filePath ? { filePath: options.filePath } : {});
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new DrapeError("PARSE_FAILED", `Couldn't read this DESIGN.md: ${reason}`, {
      cause: error,
    });
  }

  const findings = [...report.findings];
  const summary = { ...report.summary };
  // The reference linter reports unreadable YAML as a warning and returns an empty design.
  // Applying that would silently replace the app's theme with defaults, so it is an error here.
  if (report.designSystem.colors.size === 0) {
    const yaml = report.findings.find((f) => !f.rule && YAML_PROBLEM.test(f.message));
    findings.unshift({
      severity: "error",
      rule: "drapeui/no-colors",
      message: yaml
        ? `The token block couldn't be read, so no colours were found. ${firstLine(yaml.message)}`
        : "No colour tokens found. A DESIGN.md needs a `colors:` block in its YAML front matter.",
    });
    summary.errors += 1;
  }

  return {
    name: report.designSystem.name,
    description: report.designSystem.description,
    system: report.designSystem,
    findings,
    summary,
    valid: summary.errors === 0,
    sections: report.documentSections,
    repairs,
  };
}

const YAML_PROBLEM = /at line \d+, column \d+|No YAML content/;

const firstLine = (message: string) => message.split("\n")[0]?.trim() ?? message;
