import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { addToGitignore, apply, isIgnored, readHistory, undo } from "../src/index.js";

const harbor = resolve(import.meta.dirname, "../../core/test/fixtures/harbor.md");
const FIXTURE = ["app/globals.css", "components.json", "package.json", "components/ui/button.tsx"];

function project() {
  const dir = mkdtempSync(join(tmpdir(), "drapeui-history-"));
  mkdirSync(join(dir, "app"));
  mkdirSync(join(dir, "components/ui"), { recursive: true });
  for (const file of FIXTURE) {
    writeFileSync(
      join(dir, file),
      readFileSync(resolve(import.meta.dirname, "fixtures/next-app", file)),
    );
  }
  return dir;
}

/** A second design: Harbor with another primary colour. */
function ember(dir: string) {
  const path = join(dir, "ember.md");
  writeFileSync(
    path,
    readFileSync(harbor, "utf8")
      .replace(/name: Harbor/, "name: Ember")
      .replace(/#1E4E79/gi, "#B43C1E"),
  );
  return path;
}

describe("backups and undo", () => {
  it("apply → apply → undo → undo restores the file byte for byte", async () => {
    const dir = project();
    const css = join(dir, "app/globals.css");
    // Windows line endings, to prove the bytes come back as they were.
    const original = Buffer.from(readFileSync(css, "utf8").replace(/\n/g, "\r\n"));
    writeFileSync(css, original);

    await apply(harbor, { cwd: dir });
    const afterHarbor = readFileSync(css);
    await apply(ember(dir), { cwd: dir });
    expect(readFileSync(css, "utf8")).toContain("Ember");

    const first = await undo(dir);
    expect(first.design).toBe("Ember");
    expect(readFileSync(css).equals(afterHarbor)).toBe(true);

    const second = await undo(dir);
    expect(second.design).toBe("Harbor");
    expect(readFileSync(css).equals(original)).toBe(true);
    expect((await readHistory(dir)).entries).toEqual([]);
    await expect(undo(dir)).rejects.toThrow(/Nothing to undo/);
  });

  it("records each apply in the history, with a backup file", async () => {
    const dir = project();
    const result = await apply(harbor, { cwd: dir });
    const { entries } = await readHistory(dir);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ file: "app/globals.css", design: "Harbor" });
    expect(entries[0]?.backup).toMatch(/^\.drapeui\/backup\/.+-globals\.css$/);
    expect(result.backup).toEqual(entries[0]);
    expect(existsSync(join(dir, entries[0]?.backup ?? ""))).toBe(true);
  });

  it("takes no backup when nothing changes", async () => {
    const dir = project();
    await apply(harbor, { cwd: dir });
    const again = await apply(harbor, { cwd: dir });
    expect(again.backup).toBeUndefined();
    expect((await readHistory(dir)).entries).toHaveLength(1);
  });

  it("dry run writes nothing, and its result is exactly what a real run writes", async () => {
    const dir = project();
    const css = join(dir, "app/globals.css");
    const before = readFileSync(css, "utf8");
    const dry = await apply(harbor, { cwd: dir, write: false });
    expect(readFileSync(css, "utf8")).toBe(before);
    expect(existsSync(join(dir, ".drapeui"))).toBe(false);

    await apply(harbor, { cwd: dir });
    expect(readFileSync(css, "utf8")).toBe(dry.after);
  });

  it("adds the backup folder to .gitignore", async () => {
    const dir = project();
    writeFileSync(join(dir, ".gitignore"), "node_modules");
    expect(await isIgnored(dir)).toBe(false);
    await addToGitignore(dir);
    expect(await isIgnored(dir)).toBe(true);
    expect(readFileSync(join(dir, ".gitignore"), "utf8")).toBe(
      "node_modules\n\n# drapeui backups\n/.drapeui/\n",
    );
  });
});
