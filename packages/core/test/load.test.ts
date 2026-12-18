import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  DrapeError,
  GALLERY_BASE_URL,
  loadDesign,
  MAX_DESIGN_BYTES,
  parseSource,
} from "../src/index.js";

const fixtures = resolve(import.meta.dirname, "fixtures");

describe("parseSource", () => {
  it("reads awesome/<name> as a design from awesome-design-md", () => {
    const url =
      "https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md/linear.app/DESIGN.md";
    expect(parseSource("awesome/linear.app")).toEqual({
      kind: "collection",
      collection: "awesome",
      name: "linear.app",
      url,
    });
    expect(parseSource("awesome:linear.app")).toMatchObject({ kind: "collection", url });
    expect(parseSource("elsewhere/linear.app")).toMatchObject({ kind: "file" });
  });

  it("treats https links as URLs", () => {
    expect(parseSource("https://example.com/DESIGN.md")).toEqual({
      kind: "url",
      url: "https://example.com/DESIGN.md",
    });
  });

  it("refuses plain http", () => {
    expect(() => parseSource("http://example.com/DESIGN.md")).toThrow(/Only https/);
  });

  it("treats paths and .md names as files", () => {
    expect(parseSource("./DESIGN.md", { cwd: "/project" })).toMatchObject({ kind: "file" });
    expect(parseSource("designs/harbor", { cwd: "/project" })).toMatchObject({ kind: "file" });
    expect(parseSource("DESIGN.md", { cwd: "/project" })).toMatchObject({ kind: "file" });
  });

  it("prefers an existing file over a gallery name", () => {
    expect(parseSource("harbor.md", { cwd: fixtures })).toMatchObject({ kind: "file" });
    const dir = mkdtempSync(join(tmpdir(), "drapeui-"));
    writeFileSync(join(dir, "harbor"), "---\nname: x\n---\n");
    expect(parseSource("harbor", { cwd: dir })).toMatchObject({ kind: "file" });
  });

  it("treats bare lowercase names as gallery designs", () => {
    expect(parseSource("harbor", { cwd: fixtures })).toEqual({
      kind: "gallery",
      name: "harbor",
      url: `${GALLERY_BASE_URL}/harbor/DESIGN.md`,
    });
  });

  it("rejects empty and unrecognisable input", () => {
    expect(() => parseSource("  ")).toThrow(DrapeError);
    expect(() => parseSource("Not A Name!")).toThrow(/Couldn't tell/);
  });
});

describe("loadDesign", () => {
  it("reads a file", async () => {
    const design = await loadDesign("harbor.md", { cwd: fixtures });
    expect(design.source.kind).toBe("file");
    expect(design.content).toContain("name: Harbor");
  });

  it("explains a missing file", async () => {
    await expect(loadDesign("missing.md", { cwd: fixtures })).rejects.toMatchObject({
      code: "SOURCE_NOT_FOUND",
    });
  });

  it("refuses files that are far too large", async () => {
    const dir = mkdtempSync(join(tmpdir(), "drapeui-"));
    writeFileSync(join(dir, "big.md"), "x".repeat(MAX_DESIGN_BYTES + 1));
    await expect(loadDesign("big.md", { cwd: dir })).rejects.toMatchObject({
      code: "SOURCE_TOO_LARGE",
    });
  });

  it("downloads gallery designs from the repository", async () => {
    const fetch = vi.fn(async () => new Response("---\nname: Harbor\n---\n"));
    const design = await loadDesign("harbor", { cwd: fixtures, fetch });
    expect(fetch).toHaveBeenCalledWith(`${GALLERY_BASE_URL}/harbor/DESIGN.md`, expect.anything());
    expect(design.content).toContain("Harbor");
  });

  it("says when a gallery design doesn't exist", async () => {
    const fetch = vi.fn(async () => new Response("", { status: 404 }));
    await expect(loadDesign("nope", { cwd: fixtures, fetch })).rejects.toThrow(
      /no "nope" design in the gallery/,
    );
  });

  it("reports network and server failures", async () => {
    const offline = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(
      loadDesign("https://example.com/DESIGN.md", { fetch: offline }),
    ).rejects.toMatchObject({ code: "FETCH_FAILED" });

    const broken = vi.fn(async () => new Response("", { status: 500 }));
    await expect(loadDesign("https://example.com/DESIGN.md", { fetch: broken })).rejects.toThrow(
      /HTTP 500/,
    );
  });

  it("refuses oversized downloads", async () => {
    const fetch = vi.fn(async () => new Response("x".repeat(MAX_DESIGN_BYTES + 1)));
    await expect(loadDesign("https://example.com/DESIGN.md", { fetch })).rejects.toMatchObject({
      code: "SOURCE_TOO_LARGE",
    });
  });
});
