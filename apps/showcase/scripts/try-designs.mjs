// Applies every gallery design to this app, builds it, and screenshots light and dark mode.
// Usage: node scripts/try-designs.mjs [design ...]   (default: every folder in designs/)
// A design is a gallery folder name, or anything drapeui apply takes, such as awesome/linear.app.
// Screenshots land in screenshots/. Needs the CLI built: pnpm --filter drapeui build
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(app, "../..");
const cli = join(repo, "packages/cli/dist/cli.mjs");
const stylesheet = join(app, "app/globals.css");
const out = join(app, "screenshots");
const port = 3210;
const next = join(app, "node_modules/next/dist/bin/next");

const designs = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(join(repo, "designs"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

const run = (cmd, args) => execFileSync(cmd, args, { cwd: app, stdio: "inherit" });

async function waitFor(url) {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${url} didn't come up`);
}

const stock = readFileSync(stylesheet);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const failed = [];
try {
  for (const name of designs) {
    console.log(`\n── ${name}`);
    writeFileSync(stylesheet, stock);
    try {
      const source = /[/:]/.test(name) ? name : join(repo, "designs", name, "DESIGN.md");
      run("node", [cli, "apply", source, "--fonts", "google"]);
      run("node", [next, "build"]);
    } catch {
      failed.push(name);
      continue;
    }
    // Started without a shell so kill() stops the server itself.
    const server = spawn(process.execPath, [next, "start", "-p", String(port)], {
      cwd: app,
      stdio: "ignore",
    });
    try {
      await waitFor(`http://localhost:${port}`);
      for (const mode of ["light", "dark"]) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        await page.goto(`http://localhost:${port}/${mode === "dark" ? "?dark" : ""}`, {
          waitUntil: "networkidle",
        });
        await page.evaluate(() => {
          for (const a of document.getAnimations()) a.finish();
        });
        const file = `${name.replace(/[^\w.-]+/g, "-")}-${mode}.png`;
        await page.screenshot({ path: join(out, file), fullPage: true });
        await page.close();
      }
    } finally {
      server.kill();
    }
  }
} finally {
  await browser.close();
  writeFileSync(stylesheet, stock);
}

if (failed.length) {
  console.error(`\nThese designs broke the build: ${failed.join(", ")}`);
  process.exit(1);
}
console.log(`\nAll ${designs.length} designs built. Screenshots: ${out}`);
