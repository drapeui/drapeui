// Hover lab: measures every pattern on /lab/hover/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-hover.mjs                   all patterns, all browsers
//   node scripts/test-hover.mjs caption nav-pill  only these patterns
//   --browsers chromium,webkit                    only these browsers
// Needs a built app (next build). Writes lab/hover-results.json and screenshots to lab/hover/.
//
// On each page, [data-probe] is what the pointer rests on. The element whose look should
// change is found with FX below; [data-reveal] marks content that hover shows.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(join(out, "hover"), { recursive: true });
const port = 3213;
const base = `http://localhost:${port}/lab/hover`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));

/** Where to look for the change, relative to the probe (or the page, with a leading "page:"). */
const FX = {
  "underline-left": "self",
  "underline-center": "self",
  "underline-marker": "self",
  "text-roll": ".drape-text-roll > span[aria-hidden] > span",
  "image-zoom": ".drape-hover-zoom > *",
  "mono-to-colour": ".drape-hover-zoom > *",
  caption: "[data-reveal]",
  "nav-pill": "page:.drape-nav-pill__pill",
  "dim-others": "page:[data-fx]",
  "row-actions": "[data-reveal]",
  "hover-preview": "page:.drape-hover-preview__float",
  "border-draw": "parent",
  "hover-only": "[data-reveal]",
  "layout-shift": "self",
  "sticky-hover": "self",
};
const slugs = Object.keys(FX).filter((s) => only.length === 0 || only.includes(s));

// Runs in the page: how the effect element looks right now, pseudo-elements included.
const SIGNATURE = (fx) => {
  const probe = document.querySelector("[data-probe]");
  if (!probe) return "missing";
  const el =
    fx === "self"
      ? probe
      : fx === "parent"
        ? probe.parentElement
        : fx.startsWith("page:")
          ? document.querySelector(fx.slice(5))
          : probe.querySelector(fx);
  if (!el) return "missing";
  const pick = (s) =>
    [
      Number(s.opacity).toFixed(2),
      s.transform,
      s.filter,
      s.backgroundSize,
      s.backgroundPosition,
      s.backgroundColor,
      s.color,
      s.borderTopWidth,
      s.paddingTop,
      s.width,
    ].join("|");
  return [
    pick(getComputedStyle(el)),
    pick(getComputedStyle(el, "::before")),
    pick(getComputedStyle(el, "::after")),
  ].join(" / ");
};

// Runs in the page: is the content that hover reveals visible right now?
const REVEALED = () => {
  const el = document.querySelector("[data-probe] [data-reveal], [data-probe][data-reveal]");
  if (!el) return null;
  const s = getComputedStyle(el);
  return Number(s.opacity) > 0.9 && s.visibility !== "hidden";
};

const INSTRUMENT = () => {
  window.__lab = { cls: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__lab.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};

const server = spawn(
  process.execPath,
  [join(app, "node_modules/next/dist/bin/next"), "start", "-p", String(port)],
  { cwd: app, stdio: "ignore" },
);
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(base)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

/** Sample the signature until it has held still for 250ms; returns [ms, signature]. */
async function settle(page, fx, limit = 3000) {
  const start = Date.now();
  let last = await page.evaluate(SIGNATURE, fx);
  let lastChange = start;
  while (Date.now() - start < limit) {
    await page.waitForTimeout(16);
    const sig = await page.evaluate(SIGNATURE, fx);
    if (sig !== last) {
      last = sig;
      lastChange = Date.now();
    } else if (Date.now() - lastChange > 250) break;
  }
  return [lastChange - start, last];
}

async function open(browser, url, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.addInitScript(INSTRUMENT);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  return { context, page };
}

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const fx = FX[slug];
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;

    // 1. Mouse: does it answer, how fast, does it come back, does anything move.
    {
      const { context, page } = await open(browser, url, {
        viewport: { width: 1280, height: 800 },
        reducedMotion: "no-preference",
      });
      if (name === "chromium") {
        const cdp = await context.newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      }
      const rest = await page.evaluate(SIGNATURE, fx);
      r.revealedAtRest = await page.evaluate(REVEALED);
      await page.hover("[data-probe]");
      const [inMs, hovered] = await settle(page, fx);
      r.answers = hovered !== rest;
      r.hoverInMs = inMs;
      r.revealedOnHover = await page.evaluate(REVEALED);
      if (name === "chromium")
        await page.screenshot({ path: join(out, "hover", `${slug}-hover.png`) });
      await page.mouse.move(2, 2);
      const [outMs, after] = await settle(page, fx);
      r.hoverOutMs = outMs;
      r.returns = after === rest;
      r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      r.hoverSignature = hovered;
      await context.close();
    }

    // 2. Keyboard: Tab to it. Does focus get the same treatment?
    {
      const { context, page } = await open(browser, url, {
        viewport: { width: 1280, height: 800 },
        reducedMotion: "no-preference",
      });
      const rest = await page.evaluate(SIGNATURE, fx);
      let reached = false;
      for (let i = 0; i < 40 && !reached; i++) {
        await page.keyboard.press("Tab");
        reached = await page.evaluate(() => {
          const p = document.querySelector("[data-probe]");
          return Boolean(p && (p === document.activeElement || p.contains(document.activeElement)));
        });
      }
      r.keyboardReaches = reached;
      if (reached) {
        const [, focused] = await settle(page, fx);
        r.focusAnswers = focused !== rest;
        r.focusMatchesHover = focused === r.hoverSignature;
        r.revealedOnFocus = await page.evaluate(REVEALED);
      }
      await context.close();
    }

    // 3. Touch, phone size: is hidden content there, does a tap leave the effect stuck?
    if (name !== "firefox") {
      const { context, page } = await open(browser, url, {
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
        reducedMotion: "no-preference",
      });
      r.touchOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      r.revealedOnTouch = await page.evaluate(REVEALED);
      const rest = await page.evaluate(SIGNATURE, fx);
      await page.locator("[data-probe]").scrollIntoViewIfNeeded();
      await page.tap("[data-probe]");
      await page.waitForTimeout(600);
      // The finger has lifted. A hover effect still showing now is stuck until the next tap.
      r.stuckAfterTap = (await page.evaluate(SIGNATURE, fx)) !== rest;
      await page.tap("h1");
      await page.waitForTimeout(600);
      r.clearsOnNextTap = (await page.evaluate(SIGNATURE, fx)) === rest;
      if (name === "chromium")
        await page.screenshot({ path: join(out, "hover", `${slug}-touch.png`) });
      await context.close();
    }

    // 4. Reduced motion: the change should be immediate (or a plain fade).
    {
      const { context, page } = await open(browser, url, {
        viewport: { width: 1280, height: 800 },
        reducedMotion: "reduce",
      });
      await page.hover("[data-probe]");
      const [ms] = await settle(page, fx);
      r.reducedInMs = ms;
      await context.close();
    }

    // 5. The three motion characters.
    if (name === "chromium") {
      r.inByPreset = {};
      for (const preset of ["calm", "lively", "springy"]) {
        const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await context.addInitScript((p) => localStorage.setItem("lab-motion", p), preset);
        const page = await context.newPage();
        await page.goto(url, { waitUntil: "networkidle" });
        await page.waitForTimeout(300);
        await page.hover("[data-probe]");
        const [ms] = await settle(page, fx);
        r.inByPreset[preset] = ms;
        await context.close();
      }
    }

    delete r.hoverSignature;
    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

server.kill();
writeFileSync(join(out, "hover-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/hover-results.json`);
