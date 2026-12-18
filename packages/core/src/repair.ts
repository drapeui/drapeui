/**
 * Small, unambiguous mistakes that are common in DESIGN.md files written by hand or by
 * tools. The reference linter rejects them, but what the author meant is never in doubt,
 * so drapeui fixes them before linting and says what it fixed.
 */
export interface Repair {
  line: number;
  message: string;
}

export interface Repaired {
  content: string;
  repairs: Repair[];
}

/** Dimension properties where a bare `0` can only mean zero length. */
const ZERO_DIMENSIONS =
  /^(\s+)(letterSpacing|fontSize|rounded|padding|height|width|size|duration|delay)(\s*:\s*)(["']?)0\4(\s*(?:#.*)?)$/;

/** Entries of the `rounded` and `spacing` scales, e.g. `none: 0`. */
const ZERO_SCALE = /^(\s+)([\w-]+)(\s*:\s*)(["']?)0\4(\s*(?:#.*)?)$/;

/** Front matter scalars that are often prose with a colon in them. */
const PROSE_KEYS = /^(name|description)(\s*:\s+)(.+)$/;

export function repairDesign(content: string): Repaired {
  const lines = content.split(/(\r?\n)/);
  const repairs: Repair[] = [];
  let inFrontMatter = false;
  let frontMatterDone = false;
  let lineNo = 0;
  let section = "";

  for (let i = 0; i < lines.length; i += 2) {
    lineNo += 1;
    const line = lines[i] as string;
    if (!frontMatterDone && line.trim() === "---") {
      if (inFrontMatter) frontMatterDone = true;
      inFrontMatter = !inFrontMatter;
      continue;
    }
    if (!inFrontMatter) continue;
    const top = line.match(/^([\w-]+)\s*:/);
    if (top) section = top[1] as string;

    const zero = line.match(ZERO_DIMENSIONS);
    if (zero) {
      const [, indent, key, sep, , rest] = zero;
      const unit = key === "duration" || key === "delay" ? "ms" : "px";
      lines[i] = `${indent}${key}${sep}0${unit}${rest ?? ""}`;
      repairs.push({ line: lineNo, message: `${key}: 0 read as 0${unit}` });
      continue;
    }

    const scale = (section === "rounded" || section === "spacing") && line.match(ZERO_SCALE);
    if (scale) {
      const [, indent, key, sep, , rest] = scale;
      lines[i] = `${indent}${key}${sep}0px${rest ?? ""}`;
      repairs.push({ line: lineNo, message: `${section}.${key}: 0 read as 0px` });
      continue;
    }

    const prose = line.match(PROSE_KEYS);
    if (prose) {
      const [, key, sep, value] = prose as unknown as [string, string, string, string];
      const plain = !/^["'|>]/.test(value);
      if (plain && /:\s|\s#/.test(value)) {
        lines[i] = `${key}${sep}${JSON.stringify(value.trim())}`;
        repairs.push({ line: lineNo, message: `${key} quoted, because it contains a colon` });
      }
    }
  }
  return { content: lines.join(""), repairs };
}
