// Scroll lab: measures every pattern on /lab/scroll/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-scroll.mjs                 all patterns, all browsers
//   node scripts/test-scroll.mjs reveal mask     only these patterns
//   --browsers chromium,webkit                   only these browsers
// Needs a built app (next build). Writes lab/scroll-results.json and screenshots to lab/scroll/.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";
import { MOTION_PRESETS } from "../../../packages/core/dist/index.mjs";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(join(out, "scroll"), { recursive: true });
const port = 3211;
const base = `http://localhost:${port}/lab/scroll`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));

/** What to watch on each page: the element whose look should change with scroll. */
const PROBES = {
  reveal: ".drape-reveal-on-scroll",
  "reveal-css": ".drape-reveal-css",
  stagger: ".drape-stagger-item:last-child",
  parallax: ".drape-parallax",
  "parallax-hidden": "[data-trap] .drape-parallax",
  progress: ".drape-scroll-progress",
  "sticky-story": ".drape-sticky-story__visual",
  horizontal: ".drape-hscroll__track",
  mask: ".drape-mask-reveal",
  highlight: ".drape-highlight-text > span:last-of-type",
  "blur-words": ".drape-highlight-text > span:last-of-type",
  "side-in": ".drape-side-in",
  mascot: ".drape-mascot-peek__body",
  "smart-header": ".drape-smart-header",
  stack: ".drape-stack > li:first-child > .drape-stack__card",
  draw: ".drape-draw-path path",
  rows: ".drape-scroll-rows__row",
  "back-to-top": ".drape-back-to-top",
  header: ".drape-shrink-header",
  "section-color": ".drape-section-color",
  scale: ".drape-scroll-scale",
  counter: ".drape-scroll-counter > [data-count]",
  snap: ".drape-snap",
};
const slugs = Object.keys(PROBES).filter((s) => only.length === 0 || only.includes(s));

// Runs in the page: a short description of how the probe looks right now.
const SIGNATURE = (sel) => {
  const el = document.querySelector(sel);
  if (!el) return "missing";
  const s = getComputedStyle(el);
  const active = el.querySelector?.("[data-active]");
  return JSON.stringify({
    o: Number(s.opacity).toFixed(2),
    t: s.transform,
    c: s.clipPath,
    bg: s.backgroundColor,
    n: s.counterReset,
    d: s.strokeDashoffset,
    f: s.filter,
    a: active ? [...active.parentElement.children].indexOf(active) : undefined,
    sc: el.hasAttribute("data-scrolled") || undefined,
  });
};

// Runs in the page: is the probe readable while it's in the middle of the screen?
const VISIBLE = (sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const s = getComputedStyle(el);
  const target = el.matches(".drape-stagger-item, .drape-highlight-text > span") ? el : el;
  const opacity = Number(getComputedStyle(target).opacity);
  return {
    opacity,
    clipped: s.clipPath !== "none" && !/inset\(0(px|%)?( round [^)]*)?\)/.test(s.clipPath),
  };
};

const INSTRUMENT = () => {
  window.__lab = { cls: 0, shifts: 0, longTasks: 0, longTaskMs: 0, frames: [] };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) {
          window.__lab.cls += e.value;
          window.__lab.shifts++;
        }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        window.__lab.longTasks++;
        window.__lab.longTaskMs += e.duration;
      }
    }).observe({ type: "longtask", buffered: true });
  } catch {}
  let last = performance.now();
  const tick = (now) => {
    window.__lab.frames.push(now - last);
    last = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const server = spawn(
  process.execPath,
  [join(app, "node_modules/next/dist/bin/next"), "start", "-p", String(port)],
  {
    cwd: app,
    stdio: "ignore",
  },
);
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(base)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

/** Scroll the page (or the snap container) to the bottom in wheel steps, sampling the probe. */
async function scrollThrough(page, slug, { step = 120, samples } = {}) {
  const probe = PROBES[slug];
  // Wheel events go to whatever is under the pointer: put it on the page (or the snap container).
  const vp = page.viewportSize();
  await page.mouse.move(vp.width / 2, vp.height / 2);
  const seen = samples ? [await page.evaluate(SIGNATURE, probe)] : [];
  for (let i = 0; i < 160; i++) {
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(32);
    if (samples && i % 2 === 0) seen.push(await page.evaluate(SIGNATURE, probe));
    const done = await page.evaluate(() => {
      const snap = document.querySelector(".drape-snap");
      const box = snap ?? document.scrollingElement;
      return box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
    });
    if (done) break;
  }
  return seen;
}

/** Put the probe in the middle of the screen. */
const centre = (page, slug) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    // A pinned pattern is read once its pin is done: scroll to the end of the pin.
    const pin = el.closest("[data-pin]");
    const box = (pin ?? el).getBoundingClientRect();
    const target = pin
      ? window.scrollY + box.bottom - innerHeight
      : window.scrollY + box.top + box.height / 2 - innerHeight / 2;
    window.scrollTo({ top: Math.max(0, target), behavior: "instant" });
  }, PROBES[slug]);

const presetCss = (name) => {
  const v = MOTION_PRESETS[name];
  return `:root{--dui-duration-fast:${v.durationFast}ms;--dui-duration-base:${v.durationBase}ms;--dui-duration-slow:${v.durationSlow}ms;--dui-ease-out:${v.easeOut};--dui-ease-in-out:${v.easeInOut};--dui-ease-spring:${v.easeSpring};--dui-stagger:${v.stagger}ms;--dui-enter-distance:${v.enterDistance}px}`;
};

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;

    // 1. Full motion, desktop: does it move, does anything shift, how are the frames.
    {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      if (name === "chromium") {
        const cdp = await context.newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      }
      await page.addInitScript(INSTRUMENT);
      await page.goto(url, { waitUntil: "networkidle" });
      r.supportsTimeline = await page.evaluate(() => CSS.supports("animation-timeline: view()"));
      await page.evaluate(() => {
        window.__lab.frames = [];
      });
      const seen = await scrollThrough(page, slug, { samples: true });
      r.distinctStates = new Set(seen).size;
      const lab = await page.evaluate(() => window.__lab);
      const frames = lab.frames.slice(5);
      r.cls = Number(lab.cls.toFixed(4));
      r.longTasks = name === "chromium" ? lab.longTasks : null;
      r.slowFramesPct = frames.length
        ? Math.round((frames.filter((f) => f > 34).length / frames.length) * 100)
        : null;
      await centre(page, slug);
      await page.waitForTimeout(900);
      r.centred = await page.evaluate(VISIBLE, PROBES[slug]);
      if (name === "chromium")
        await page.screenshot({ path: join(out, "scroll", `${slug}-desktop.png`) });
      await context.close();
    }

    // 2. Reduced motion: nothing should move, everything should be readable.
    {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "networkidle" });
      const seen = await scrollThrough(page, slug, { samples: true });
      r.reducedStates = new Set(seen).size;
      await centre(page, slug);
      await page.waitForTimeout(300);
      r.reducedCentred = await page.evaluate(VISIBLE, PROBES[slug]);
      await context.close();
    }

    // 3. Phone width: no sideways overflow, still readable.
    {
      const context = await browser.newContext({
        viewport: { width: 375, height: 812 },
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "networkidle" });
      await scrollThrough(page, slug);
      r.mobileOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      await centre(page, slug);
      await page.waitForTimeout(900);
      r.mobileCentred = await page.evaluate(VISIBLE, PROBES[slug]);
      if (name === "chromium")
        await page.screenshot({ path: join(out, "scroll", `${slug}-mobile.png`) });
      await context.close();
    }

    // 4. JavaScript never arrives (slow network, error, blocked): is the content still there?
    if (name === "chromium") {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await context.route(/\/_next\/static\/chunks\/.*\.js/, (route) => route.abort());
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "load" });
      await centre(page, slug);
      await page.waitForTimeout(900);
      r.noJsCentred = await page.evaluate(VISIBLE, PROBES[slug]);
      await context.close();
    }

    // 5. The three motion characters: how long time-based patterns take to settle.
    if (
      name === "chromium" &&
      ["reveal", "stagger", "sticky-story", "header", "section-color"].includes(slug)
    ) {
      r.settleMs = {};
      for (const preset of ["calm", "lively", "springy"]) {
        const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        const page = await context.newPage();
        await page.goto(url, { waitUntil: "networkidle" });
        await page.addStyleTag({ content: presetCss(preset) });
        await centre(page, slug);
        const start = Date.now();
        let last = "";
        let stableSince = start;
        while (Date.now() - start < 3000) {
          const sig = await page.evaluate(SIGNATURE, PROBES[slug]);
          if (sig !== last) {
            last = sig;
            stableSince = Date.now();
          }
          if (Date.now() - stableSince > 250) break;
          await page.waitForTimeout(16);
        }
        r.settleMs[preset] = stableSince - start;
        await context.close();
      }
    }

    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

server.kill();
writeFileSync(join(out, "scroll-results.json"), `${JSON.stringify(results, null, 2)}\n`);
console.log(`\n${results.length} runs. Results: lab/scroll-results.json`);
