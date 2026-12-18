import {
  type DesignSystemState,
  type Finding,
  type LintReport,
  lint,
} from "@google/design.md/linter";
import { DrapeError } from "./errors.js";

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
}

export interface ResolveOptions {
  /** Path of the file on disk, used to resolve `@` references next to it. */
  filePath?: string;
}

/** Parse and validate a DESIGN.md with `@google/design.md`, keeping its findings. */
export function resolveDesign(content: string, options: ResolveOptions = {}): ResolvedDesign {
  let report: LintReport;
  try {
    report = lint(content, options.filePath ? { filePath: options.filePath } : {});
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new DrapeError("PARSE_FAILED", `Couldn't read this DESIGN.md: ${reason}`, {
      cause: error,
    });
  }

  return {
    name: report.designSystem.name,
    description: report.designSystem.description,
    system: report.designSystem,
    findings: report.findings,
    summary: report.summary,
    valid: report.summary.errors === 0,
  };
}
