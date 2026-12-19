// Entrance lab: measures every pattern on /lab/entrance/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-entrance.mjs                   all patterns, all browsers
//   node scripts/test-entrance.mjs lines curtain     only these patterns
//   --browsers chromium,webkit                       only these browsers
// Needs a built app (next build). Writes lab/entrance-results.json and screenshots to lab/entrance/.
//
// The probe on each page is the element marked [data-probe]: the last thing to arrive.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(join(out, "entrance"), { recursive: true });
const port = 3212;
const base = `http://localhost:${port}/lab/entrance`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));

const SLUGS = [
  "hero-sequence",
  "fade",
  "blur-in",
  "scale-in",
  "lines",
  "split-words",
  "split-letters",
  "curtain",
  "nav-drop",
  "logo-draw",
  "badge-pop",
  "cards",
  "slow-sequence",
  "hydration-gate",
  "starting-style",
];
const slugs = SLUGS.filter((s) => only.length === 0 || only.includes(s));

// Runs before the page's own scripts: samples how the probe (and everything that animates
// inside it) looks on every frame from the start, and records LCP and layout shifts.
const INSTRUMENT = () => {
  const lab = { samples: [], lcp: null, cls: 0, start: performance.now() };
  window.__lab = lab;
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) lab.lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) lab.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
  const look = (el) => {
    let opacity = 1;
    let moved = false;
    let clipped = false;
    let blurred = false;
    // Walk up to the page: an ancestor's fade or transform counts too.
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e);
      opacity *= Number(s.opacity);
      if (s.transform !== "none" && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(s.transform)) moved = true;
      if (s.clipPath !== "none" && !/inset\(0(px|%)?( 0(px|%)?)*( round [^)]*)?\)/.test(s.clipPath))
        clipped = true;
      if (s.filter !== "none" && s.filter !== "blur(0px)") blurred = true;
    }
    // Parts inside the probe (split words, drawn paths) count as well.
    for (const part of el.querySelectorAll(
      ".drape-split-part, path, .drape-enter-lines span span",
    )) {
      const s = getComputedStyle(part);
      if (Number(s.opacity) < 0.99) opacity = Math.min(opacity, Number(s.opacity));
      if (s.transform !== "none" && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(s.transform)) moved = true;
      if (s.strokeDashoffset && !/^0(px)?$/.test(s.strokeDashoffset)) moved = true;
    }
    return { opacity: Math.round(opacity * 100) / 100, moved, clipped, blurred };
  };
  const tick = () => {
    const el = document.querySelector("[data-probe]");
    if (el) {
      const l = look(el);
      const last = lab.samples.at(-1);
      const key = JSON.stringify(l);
      if (!last || last.key !== key) lab.samples.push({ t: performance.now(), key, ...l });
    }
    if (performance.now() - lab.start < 6000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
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

const done = (s) => s.opacity >= 0.99 && !s.moved && !s.clipped && !s.blurred;

/** Summarise the probe's timeline: when it was first readable, when it settled, any flash. */
function summarise(samples) {
  if (!samples.length) return { readableMs: null, settledMs: null, flash: false };
  const firstDone = samples.find(done);
  const last = samples.at(-1);
  // A flash: readable, then hidden again (painted, then reset by a script).
  let seenVisible = false;
  let flash = false;
  for (const s of samples) {
    if (s.opacity >= 0.99) seenVisible = true;
    else if (seenVisible && s.opacity < 0.5) flash = true;
  }
  return {
    readableMs: firstDone ? Math.round(firstDone.t) : null,
    settledMs: done(last) ? Math.round(last.t) : null,
    flash,
  };
}

async function measure(browser, name, url, { viewport, reducedMotion, slowJs, noJs, throttle }) {
  const context = await browser.newContext({ viewport, reducedMotion });
  if (slowJs)
    await context.route(/\/_next\/static\/chunks\/.*\.js/, async (route) => {
      await new Promise((r) => setTimeout(r, slowJs));
      await route.continue();
    });
  if (noJs) await context.route(/\/_next\/static\/chunks\/.*\.js/, (route) => route.abort());
  const page = await context.newPage();
  if (throttle && name === "chromium") {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
  }
  await page.addInitScript(INSTRUMENT);
  await page.goto(url, { waitUntil: "commit" });
  await page.waitForTimeout(slowJs ? 6000 : 4000);
  const lab = await page.evaluate(() => window.__lab);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  return { page, context, lab, overflow };
}

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;

    // 1. Desktop, CPU slowed 4× in Chromium: when is it readable, when settled, LCP, CLS.
    {
      const m = await measure(browser, name, url, {
        viewport: { width: 1280, height: 800 },
        reducedMotion: "no-preference",
        throttle: 4,
      });
      Object.assign(r, summarise(m.lab.samples));
      r.lcpMs = m.lab.lcp === null ? null : Math.round(m.lab.lcp);
      r.cls = Number(m.lab.cls.toFixed(4));
      r.states = m.lab.samples.length;
      if (name === "chromium")
        await m.page.screenshot({ path: join(out, "entrance", `${slug}-desktop.png`) });
      await m.context.close();
    }

    // 2. Reduced motion: readable at once.
    {
      const m = await measure(browser, name, url, {
        viewport: { width: 1280, height: 800 },
        reducedMotion: "reduce",
      });
      r.reduced = summarise(m.lab.samples);
      await m.context.close();
    }

    // 3. Phone width: no sideways overflow.
    {
      const m = await measure(browser, name, url, {
        viewport: { width: 375, height: 812 },
        reducedMotion: "no-preference",
      });
      r.mobileOverflow = m.overflow;
      r.mobile = summarise(m.lab.samples);
      if (name === "chromium")
        await m.page.screenshot({ path: join(out, "entrance", `${slug}-mobile.png`) });
      await m.context.close();
    }

    if (name === "chromium") {
      // 4. JavaScript arrives 2.5s late (a slow phone on a slow network).
      {
        const m = await measure(browser, name, url, {
          viewport: { width: 1280, height: 800 },
          reducedMotion: "no-preference",
          slowJs: 2500,
        });
        r.slowJs = summarise(m.lab.samples);
        await m.context.close();
      }
      // 5. JavaScript never arrives.
      {
        const m = await measure(browser, name, url, {
          viewport: { width: 1280, height: 800 },
          reducedMotion: "no-preference",
          noJs: true,
        });
        r.noJs = summarise(m.lab.samples);
        await m.context.close();
      }
      // 6. The three motion characters: when it settles in each.
      r.settleByPreset = {};
      for (const preset of ["calm", "lively", "springy"]) {
        const m = await measure(browser, name, `${url}?motion=${preset}`, {
          viewport: { width: 1280, height: 800 },
          reducedMotion: "no-preference",
        });
        r.settleByPreset[preset] = summarise(m.lab.samples).settledMs;
        await m.context.close();
      }
    }

    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

server.kill();
writeFileSync(join(out, "entrance-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/entrance-results.json`);
