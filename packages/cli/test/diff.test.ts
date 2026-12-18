import { describe, expect, it } from "vitest";
import { unifiedDiff } from "../src/index.js";

const lines = (n: number) => Array.from({ length: n }, (_, i) => `line ${i + 1}`);

describe("unifiedDiff", () => {
  it("is empty when nothing changes", () => {
    expect(unifiedDiff("a\nb\n", "a\nb\n", "x.css")).toBe("");
  });

  it("shows changes with three lines of context", () => {
    const before = lines(20);
    const after = [...before];
    after[9] = "changed";
    const diff = unifiedDiff(before.join("\n"), after.join("\n"), "x.css", { color: false });
    expect(diff.split("\n")).toEqual([
      "--- x.css",
      "+++ x.css (after drapeui apply)",
      "@@ -7,7 +7,7 @@",
      " line 7",
      " line 8",
      " line 9",
      "-line 10",
      "+changed",
      " line 11",
      " line 12",
      " line 13",
    ]);
  });

  it("merges nearby changes and splits distant ones", () => {
    const before = lines(40);
    const near = [...before];
    near[5] = "a";
    near[9] = "b";
    expect(
      unifiedDiff(before.join("\n"), near.join("\n"), "x", { color: false }).match(/@@/g),
    ).toHaveLength(2);
    const far = [...before];
    far[5] = "a";
    far[30] = "b";
    expect(
      unifiedDiff(before.join("\n"), far.join("\n"), "x", { color: false }).match(/@@/g),
    ).toHaveLength(4);
  });

  it("counts added lines in the hunk header", () => {
    const diff = unifiedDiff("a\nb\n", "a\nnew\nb\n", "x", { color: false });
    expect(diff).toContain("@@ -1,2 +1,3 @@");
    expect(diff).toContain("+new");
  });
});
