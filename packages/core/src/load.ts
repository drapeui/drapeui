import { existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { DrapeError } from "./errors.js";

/** Where gallery designs are served from: `designs/<name>/DESIGN.md` in the main repository. */
export const GALLERY_BASE_URL =
  "https://raw.githubusercontent.com/poyrazavsever/drapeui/main/designs";

/** DESIGN.md files are small; anything bigger is almost certainly the wrong file. */
export const MAX_DESIGN_BYTES = 1024 * 1024;

const GALLERY_NAME = /^[a-z0-9][a-z0-9-]{0,63}$/;

/**
 * Community collections drapeui reads directly, by prefix. `awesome/linear.app` is
 * `design-md/linear.app/DESIGN.md` in VoltAgent/awesome-design-md.
 */
export const COLLECTIONS = {
  awesome: {
    title: "awesome-design-md",
    base: "https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md",
    browse: "https://github.com/VoltAgent/awesome-design-md/tree/main/design-md",
  },
} as const;

export type CollectionName = keyof typeof COLLECTIONS;

const COLLECTION_REF = /^([a-z]+)[/:]([a-z0-9][a-z0-9.-]{0,63})$/;

export type DesignSource =
  | { kind: "file"; path: string }
  | { kind: "url"; url: string }
  | { kind: "gallery"; name: string; url: string }
  | { kind: "collection"; collection: CollectionName; name: string; url: string };

export interface LoadedDesign {
  source: DesignSource;
  content: string;
}

export interface SourceOptions {
  /** Directory relative paths are resolved against. Defaults to `process.cwd()`. */
  cwd?: string;
}

export interface LoadOptions extends SourceOptions {
  /** Used for URLs and gallery designs. Defaults to the global `fetch`. */
  fetch?: typeof globalThis.fetch;
}

/**
 * Decide what a user-supplied design argument points to.
 *
 * - `https://…` is a URL.
 * - A path that exists, or anything with a slash or a `.md` ending, is a file.
 * - A bare lowercase name such as `harbor` is a gallery design.
 * - `awesome/<name>` (or `awesome:<name>`) is a design from awesome-design-md, unless a
 *   file or folder with that path exists.
 */
export function parseSource(input: string, options: SourceOptions = {}): DesignSource {
  const value = input.trim();
  if (value === "") {
    throw new DrapeError(
      "SOURCE_INVALID",
      "No design given. Pass a file, a URL or a gallery name.",
    );
  }

  if (/^https?:\/\//i.test(value)) {
    if (!/^https:\/\//i.test(value)) {
      throw new DrapeError("SOURCE_INVALID", `Only https URLs are supported: ${value}`);
    }
    return { kind: "url", url: value };
  }

  const path = resolve(options.cwd ?? process.cwd(), value);
  const ref = value.match(COLLECTION_REF);
  if (ref?.[1] && ref[1] in COLLECTIONS && !existsSync(path)) {
    const collection = ref[1] as CollectionName;
    const name = ref[2] as string;
    return {
      kind: "collection",
      collection,
      name,
      url: `${COLLECTIONS[collection].base}/${name}/DESIGN.md`,
    };
  }
  if (existsSync(path) || /[\\/]/.test(value) || /\.md$/i.test(value)) {
    return { kind: "file", path };
  }

  if (GALLERY_NAME.test(value)) {
    return { kind: "gallery", name: value, url: `${GALLERY_BASE_URL}/${value}/DESIGN.md` };
  }

  throw new DrapeError(
    "SOURCE_INVALID",
    `Couldn't tell what "${value}" is. Pass a path to a DESIGN.md, an https URL, or a gallery name like "harbor".`,
  );
}

/** Read a DESIGN.md from a file, a URL or the gallery. */
export async function loadDesign(input: string, options: LoadOptions = {}): Promise<LoadedDesign> {
  const source = parseSource(input, options);
  const content =
    source.kind === "file"
      ? await readDesignFile(source.path)
      : await fetchDesign(source, options.fetch ?? globalThis.fetch);
  return { source, content };
}

async function readDesignFile(path: string): Promise<string> {
  let size: number;
  try {
    const info = await stat(path);
    if (!info.isFile()) {
      throw new DrapeError("SOURCE_NOT_FOUND", `${path} is not a file.`);
    }
    size = info.size;
  } catch (error) {
    if (error instanceof DrapeError) throw error;
    throw new DrapeError("SOURCE_NOT_FOUND", `Couldn't find a DESIGN.md at ${path}`, {
      cause: error,
    });
  }
  if (size > MAX_DESIGN_BYTES) {
    throw tooLarge(path, size);
  }
  return readFile(path, "utf8");
}

async function fetchDesign(
  source: Extract<DesignSource, { url: string }>,
  fetchImpl: typeof globalThis.fetch,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchImpl(source.url, { headers: { accept: "text/markdown, text/plain" } });
  } catch (error) {
    throw new DrapeError("FETCH_FAILED", `Couldn't reach ${source.url}. Check your connection.`, {
      cause: error,
    });
  }

  if (response.status === 404) {
    throw new DrapeError(
      "SOURCE_NOT_FOUND",
      source.kind === "gallery"
        ? `There's no "${source.name}" design in the gallery yet.`
        : source.kind === "collection"
          ? `There's no "${source.name}" design in ${COLLECTIONS[source.collection].title}. See ${COLLECTIONS[source.collection].browse}`
          : `Nothing found at ${source.url}`,
    );
  }
  if (!response.ok) {
    throw new DrapeError(
      "FETCH_FAILED",
      `Couldn't download ${source.url} (HTTP ${response.status}).`,
    );
  }

  const declared = Number(response.headers.get("content-length") ?? 0);
  if (declared > MAX_DESIGN_BYTES) {
    throw tooLarge(source.url, declared);
  }
  const text = await response.text();
  const size = Buffer.byteLength(text, "utf8");
  if (size > MAX_DESIGN_BYTES) {
    throw tooLarge(source.url, size);
  }
  return text;
}

function tooLarge(where: string, bytes: number): DrapeError {
  const kb = Math.round(bytes / 1024);
  return new DrapeError(
    "SOURCE_TOO_LARGE",
    `${where} is ${kb} KB. A DESIGN.md is usually under 100 KB; is this the right file?`,
  );
}
