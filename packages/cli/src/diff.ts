import { styleText } from "node:util";

export interface DiffOptions {
  /** Lines of unchanged context around each change. */
  context?: number;
  color?: boolean;
}

type Op = { kind: " " | "-" | "+"; line: string };

/** A unified diff of two texts, line by line. Returns "" when they're equal. */
export function unifiedDiff(
  before: string,
  after: string,
  file: string,
  options: DiffOptions = {},
): string {
  if (before === after) return "";
  const context = options.context ?? 3;
  const paint = (style: Parameters<typeof styleText>[0], s: string) =>
    options.color === false ? s : styleText(style, s);

  const ops = diffLines(split(before), split(after));

  // Each change pulls in `context` lines on both sides; overlapping windows merge into one hunk.
  const ranges: Array<[number, number]> = [];
  ops.forEach((op, index) => {
    if (op.kind === " ") return;
    const from = Math.max(0, index - context);
    const to = Math.min(ops.length, index + context + 1);
    const last = ranges.at(-1);
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else ranges.push([from, to]);
  });

  const hunks = ranges.map(([from, to]) => {
    let oldLine = 1;
    let newLine = 1;
    for (const op of ops.slice(0, from)) {
      if (op.kind !== "+") oldLine++;
      if (op.kind !== "-") newLine++;
    }
    const slice = ops.slice(from, to);
    const oldCount = slice.filter((o) => o.kind !== "+").length;
    const newCount = slice.filter((o) => o.kind !== "-").length;
    const lines = [paint("cyan", `@@ -${oldLine},${oldCount} +${newLine},${newCount} @@`)];
    for (const op of slice) {
      const text = `${op.kind}${op.line}`;
      lines.push(
        op.kind === "-" ? paint("red", text) : op.kind === "+" ? paint("green", text) : text,
      );
    }
    return lines.join("\n");
  });

  return [
    paint("bold", `--- ${file}`),
    paint("bold", `+++ ${file} (after drapeui apply)`),
    ...hunks,
  ].join("\n");
}

const split = (text: string) => text.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");

/** Longest-common-subsequence diff. Stylesheets are a few hundred lines, so O(n·m) is fine. */
function diffLines(a: string[], b: string[]): Op[] {
  const n = a.length;
  const m = b.length;
  const table = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let x = n - 1; x >= 0; x--) {
    const row = table[x] as Uint32Array;
    const below = table[x + 1] as Uint32Array;
    for (let y = m - 1; y >= 0; y--) {
      row[y] =
        a[x] === b[y]
          ? (below[y + 1] as number) + 1
          : Math.max(below[y] as number, row[y + 1] as number);
    }
  }
  const ops: Op[] = [];
  let x = 0;
  let y = 0;
  while (x < n && y < m) {
    if (a[x] === b[y]) {
      ops.push({ kind: " ", line: a[x] as string });
      x++;
      y++;
    } else if ((table[x + 1]?.[y] ?? 0) >= (table[x]?.[y + 1] ?? 0)) {
      ops.push({ kind: "-", line: a[x++] as string });
    } else {
      ops.push({ kind: "+", line: b[y++] as string });
    }
  }
  while (x < n) ops.push({ kind: "-", line: a[x++] as string });
  while (y < m) ops.push({ kind: "+", line: b[y++] as string });
  return ops;
}
