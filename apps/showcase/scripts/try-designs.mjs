// Applies every gallery design to this app, builds it, and screenshots light and dark mode.
// Usage: node scripts/try-designs.mjs [design ...]   (default: every folder in designs/)
// A design is a gallery folder name, or anything drapeui apply takes, such as awesome/linear.app.
// Options:
//   --page /landing       the page to shoot (default: /)
//   --size 1440x900       viewport; with --fold only the first screen is shot
//   --fold                shoot the first screen instead of the full page
//   --stock               also shoot the app as it is, without a design ("before")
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

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args.splice(i, 2)[1];
};
const flag = (name) => {
  const i = args.indexOf(name);
  if (i !== -1) args.splice(i, 1);
  return i !== -1;
};
const pagePath = option("--page") ?? "/";
const [width, height] = (option("--size") ?? "1280x900").split("x").map(Number);
const fold = flag("--fold");
const withStock = flag("--stock");
const slug = pagePath === "/" ? "" : `${pagePath.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "")}-`;

const named = args.length
  ? args
  : readdirSync(join(repo, "designs"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
const designs = withStock ? ["stock", ...named] : named;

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
      if (name !== "stock") {
        const source = /[/:]/.test(name) ? name : join(repo, "designs", name, "DESIGN.md");
        run("node", [cli, "apply", source, "--fonts", "google"]);
      }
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
        const page = await browser.newPage({ viewport: { width, height } });
        await page.goto(`http://localhost:${port}${pagePath}${mode === "dark" ? "?dark" : ""}`, {
          waitUntil: "networkidle",
        });
        await page.evaluate(() => {
          for (const a of document.getAnimations()) a.finish();
        });
        const file = `${slug}${name.replace(/[^\w.-]+/g, "-")}-${mode}.png`;
        await page.screenshot({ path: join(out, file), fullPage: !fold });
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
