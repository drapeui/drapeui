// Builds the before/after demo for the README from try-designs screenshots:
//   assets/demo/before-after.png  a split still: the stock app on the left, a design on the right
//   assets/demo/before-after.mp4  a wipe from the stock app through several designs
//   assets/demo/before-after.gif  the same, smaller, for places that can't play video
//
// First shoot the landing page:
//   node scripts/try-designs.mjs --stock --page /landing --size 1440x900 --fold citrus dusk paper …
// Then: node scripts/before-after.mjs citrus dusk:dark paper …   (the first design is the still)
// The video and GIF need ffmpeg on the PATH.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(app, "screenshots");
const out = join(app, "../../assets/demo");
const W = 1440;
const H = 900;
const FPS = 30;

const designs = process.argv.slice(2).map((arg) => {
  const [name, mode = "light"] = arg.split(":");
  return { name, mode, title: name.charAt(0).toUpperCase() + name.slice(1) };
});
if (designs.length === 0) {
  console.error("Usage: node scripts/before-after.mjs <design[:dark]> …");
  process.exit(1);
}

const dataUrl = (file) =>
  `data:image/png;base64,${readFileSync(join(shots, file)).toString("base64")}`;
const before = dataUrl("landing-stock-light.png");
const after = designs.map((d) => ({ ...d, src: dataUrl(`landing-${d.name}-${d.mode}.png`) }));

const html = `<!doctype html><html><head><style>
  @import url("https://fonts.googleapis.com/css2?family=Fredoka:wght@600&family=JetBrains+Mono:wght@500&display=swap");
  * { margin: 0; box-sizing: border-box; }
  body { width: ${W}px; height: ${H}px; overflow: hidden; background: #0b1220; }
  .layer { position: absolute; inset: 0; background-size: cover; background-position: top center; }
  .line { position: absolute; top: 0; bottom: 0; width: 3px; margin-left: -1.5px; background: #fff;
    box-shadow: 0 0 0 1px rgba(11,18,32,.15), 0 0 24px rgba(11,18,32,.35); }
  .knob { position: absolute; top: 50%; left: 50%; width: 52px; height: 52px; margin: -26px 0 0 -26px;
    border-radius: 50%; background: #fff; display: grid; place-items: center;
    box-shadow: 0 6px 20px rgba(11,18,32,.35); color: #1E6BF0; font: 600 22px Fredoka, sans-serif; }
  .tag { position: absolute; top: 116px; padding: 8px 16px; border-radius: 999px;
    font: 600 20px Fredoka, sans-serif; letter-spacing: .01em; box-shadow: 0 4px 14px rgba(11,18,32,.2); }
  .tag.before { left: 28px; background: #fff; color: #0b1220; }
  .tag.after { right: 28px; background: #1E6BF0; color: #fff; }
  .cmd { position: absolute; left: 50%; bottom: 36px; transform: translateX(-50%); padding: 14px 24px;
    border-radius: 14px; background: #0b1220; color: #fff; white-space: nowrap;
    font: 500 22px "JetBrains Mono", monospace; box-shadow: 0 10px 30px rgba(11,18,32,.35); }
  .cmd b { color: #5CDFD5; font-weight: 500; }
</style></head><body>
  <div class="layer" id="from" style="background-image:url(${before})"></div>
  <div class="layer" id="to"></div>
  <div class="line" id="line"><div class="knob">‹ ›</div></div>
  <div class="tag before" id="tagFrom">Before</div>
  <div class="tag after" id="tagTo"></div>
  <div class="cmd"><b>$</b> npx drapeui apply <span id="cmd"></span></div>
<script>
  const after = ${JSON.stringify(after.map(({ src, title, name }) => ({ src, title, name })))};
  const stock = ${JSON.stringify(before)};
  // x: where the line is, from 0 (all "to") to 1 (all "from").
  window.frame = ({ from, to, x }) => {
    const f = from < 0 ? { src: stock, title: "Before" } : after[from];
    const t = after[to];
    document.getElementById("from").style.backgroundImage = "url(" + f.src + ")";
    const toEl = document.getElementById("to");
    toEl.style.backgroundImage = "url(" + t.src + ")";
    toEl.style.clipPath = "inset(0 0 0 " + (x * 100) + "%)";
    document.getElementById("line").style.left = (x * 100) + "%";
    document.getElementById("tagFrom").textContent = from < 0 ? "Before" : f.title;
    document.getElementById("tagTo").textContent = t.title;
    document.getElementById("cmd").textContent = t.name;
  };
</script></body></html>`;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Each step wipes from the previous design (or the stock app) to the next one. */
function timeline() {
  const frames = [];
  const hold = (state, seconds) => {
    for (let i = 0; i < seconds * FPS; i++) frames.push(state);
  };
  const wipe = (from, to, seconds, end = 0) => {
    const n = Math.round(seconds * FPS);
    for (let i = 0; i <= n; i++) frames.push({ from, to, x: 1 - ease(i / n) * (1 - end) });
  };
  hold({ from: -1, to: 0, x: 1 }, 1);
  wipe(-1, 0, 1.2, 0.5); // stop half way: before | after
  hold({ from: -1, to: 0, x: 0.5 }, 1.6);
  const n = Math.round(0.8 * FPS);
  for (let i = 0; i <= n; i++) frames.push({ from: -1, to: 0, x: 0.5 - ease(i / n) * 0.5 });
  hold({ from: -1, to: 0, x: 0 }, 1);
  for (let k = 1; k < after.length; k++) {
    wipe(k - 1, k, 1);
    hold({ from: k - 1, to: k, x: 0 }, 1.2);
  }
  wipe(after.length - 1, 0, 1); // back to the first design, so the loop is seamless
  return frames;
}

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);

await page.evaluate((s) => window.frame(s), { from: -1, to: 0, x: 0.5 });
await page.screenshot({ path: join(out, "before-after.png") });
console.log(`Still: ${join(out, "before-after.png")}`);

let ffmpeg = true;
try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
} catch {
  ffmpeg = false;
  console.log("ffmpeg isn't on the PATH, so no video or GIF.");
}

if (ffmpeg) {
  const dir = mkdtempSync(join(tmpdir(), "drapeui-demo-"));
  const frames = timeline();
  for (const [i, state] of frames.entries()) {
    await page.evaluate((s) => window.frame(s), state);
    await page.screenshot({ path: join(dir, `${String(i).padStart(5, "0")}.png`) });
  }
  const input = [
    "-y",
    "-loglevel",
    "error",
    "-framerate",
    String(FPS),
    "-i",
    join(dir, "%05d.png"),
  ];
  execFileSync("ffmpeg", [
    ...input,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "20",
    "-movflags",
    "+faststart",
    join(out, "before-after.mp4"),
  ]);
  execFileSync("ffmpeg", [
    ...input,
    "-vf",
    "fps=15,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=192[p];[b][p]paletteuse=dither=sierra2_4a",
    "-loop",
    "0",
    join(out, "before-after.gif"),
  ]);
  rmSync(dir, { recursive: true, force: true });
  console.log(`Video: ${join(out, "before-after.mp4")}\nGIF: ${join(out, "before-after.gif")}`);
}
await browser.close();
