import { styleText } from "node:util";
import type { Finding, ResolvedDesign } from "@drapeui/core";

const ORDER = ["error", "warning", "info"] as const;
const STYLE = { error: "red", warning: "yellow", info: "dim" } as const;
const MARK = { error: "✗", warning: "!", info: "·" } as const;
const LABEL = { error: "error", warning: "warning", info: "note" } as const;

/** drapeui lint's report: findings grouped by severity, errors first, with token paths. */
export function formatLint(design: ResolvedDesign, label: string): string {
  const lines: string[] = [];
  const name = design.name ? `${design.name} ${styleText("dim", `(${label})`)}` : label;
  for (const severity of ORDER) {
    const group = design.findings.filter((f) => f.severity === severity);
    if (group.length === 0) continue;
    lines.push("");
    for (const f of group) lines.push(`  ${styleText(STYLE[severity], MARK[severity])} ${line(f)}`);
  }
  for (const r of design.repairs) {
    lines.push(
      `  ${styleText("dim", "·")} ${styleText("dim", `fixed before reading: ${r.message}`)}`,
    );
  }

  const { errors, warnings } = design.summary;
  const counts = [plural(errors, LABEL.error), plural(warnings, LABEL.warning)].join(", ");
  const verdict = design.valid
    ? `${styleText("green", "✓")} ${styleText("bold", name)} can be applied · ${counts}`
    : `${styleText("red", "✗")} ${styleText("bold", name)} can't be applied yet · ${counts}`;
  return [verdict, ...lines].join("\n");
}

function line(f: Finding): string {
  const message = f.message.split("\n")[0]?.trim() ?? f.message;
  return f.path ? `${styleText("dim", f.path)}  ${message}` : message;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
