import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { basename, join, relative, resolve } from "node:path";
import { CliError } from "./errors.js";

/** drapeui's own folder in the project: backups and the apply history. */
export const DRAPE_DIR = ".drapeui";

export interface HistoryEntry {
  /** Stylesheet path, relative to the project root. */
  file: string;
  /** Backup of the stylesheet from before this apply, relative to the project root. */
  backup: string;
  design: string;
  at: string;
}

interface History {
  version: 1;
  entries: HistoryEntry[];
  /** Set once the user has been asked about .gitignore. */
  gitignoreAsked?: boolean;
}

const historyPath = (root: string) => join(root, DRAPE_DIR, "history.json");
const toPosix = (p: string) => p.replace(/\\/g, "/");

export async function readHistory(root: string): Promise<History> {
  const path = historyPath(root);
  if (!existsSync(path)) return { version: 1, entries: [] };
  try {
    const data = JSON.parse(await readFile(path, "utf8"));
    return {
      version: 1,
      entries: Array.isArray(data.entries) ? data.entries : [],
      gitignoreAsked: data.gitignoreAsked === true,
    };
  } catch {
    throw new CliError(
      `${toPosix(relative(process.cwd(), path))} is damaged. Delete it to start a fresh history.`,
    );
  }
}

async function saveHistory(root: string, history: History): Promise<void> {
  await mkdir(join(root, DRAPE_DIR), { recursive: true });
  await writeFile(historyPath(root), `${JSON.stringify(history, null, 2)}\n`, "utf8");
}

/** Copy the stylesheet, byte for byte, before drapeui changes it. */
export async function backup(
  root: string,
  stylesheet: string,
  design: string,
  now = new Date(),
): Promise<HistoryEntry> {
  const dir = join(root, DRAPE_DIR, "backup");
  await mkdir(dir, { recursive: true });
  const stamp = now.toISOString().replace(/[:.]/g, "-");
  const history = await readHistory(root);
  let target = join(dir, `${stamp}-${basename(stylesheet)}`);
  for (let n = 2; existsSync(target); n++)
    target = join(dir, `${stamp}-${n}-${basename(stylesheet)}`);
  await copyFile(stylesheet, target);

  const entry: HistoryEntry = {
    file: toPosix(relative(root, stylesheet)),
    backup: toPosix(relative(root, target)),
    design,
    at: now.toISOString(),
  };
  history.entries.push(entry);
  await saveHistory(root, history);
  return entry;
}

/** Restore the stylesheet from the latest backup and drop it from the history. */
export async function undo(root: string): Promise<HistoryEntry> {
  const history = await readHistory(root);
  const entry = history.entries.pop();
  if (!entry)
    throw new CliError("Nothing to undo: there are no drapeui backups left for this project.");
  const source = resolve(root, entry.backup);
  if (!existsSync(source)) {
    throw new CliError(
      `The backup ${entry.backup} is missing, so ${entry.file} can't be restored.`,
    );
  }
  await copyFile(source, resolve(root, entry.file));
  await unlink(source);
  await saveHistory(root, history);
  return entry;
}

/** Whether .gitignore already covers drapeui's folder. */
export async function isIgnored(root: string): Promise<boolean> {
  const path = join(root, ".gitignore");
  if (!existsSync(path)) return false;
  const lines = (await readFile(path, "utf8")).split(/\r?\n/).map((l) => l.trim());
  return lines.some((l) => /^\/?\.drapeui\/?(\*\*?)?$/.test(l));
}

export async function addToGitignore(root: string): Promise<void> {
  const path = join(root, ".gitignore");
  const current = existsSync(path) ? await readFile(path, "utf8") : "";
  const sep = current === "" || current.endsWith("\n") ? "" : "\n";
  await writeFile(path, `${current}${sep}\n# drapeui backups\n/${DRAPE_DIR}/\n`, "utf8");
}

export async function markGitignoreAsked(root: string): Promise<void> {
  const history = await readHistory(root);
  history.gitignoreAsked = true;
  await saveHistory(root, history);
}
