/**
 * Colour math for theme mapping: OKLCH (what shadcn and Tailwind v4 use), WCAG contrast,
 * gamut mapping and contrast repair. Formulas from Björn Ottosson's OKLab and WCAG 2.2.
 */

export interface Oklch {
  /** Perceptual lightness, 0–1. */
  l: number;
  /** Chroma, 0 to roughly 0.37 inside sRGB. */
  c: number;
  /** Hue in degrees, 0–360. Meaningless when chroma is ~0. */
  h: number;
  /** Opacity, 0–1. */
  alpha: number;
}

type Rgb = readonly [number, number, number];

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function linearToOklch([r, g, b]: Rgb, alpha = 1): Oklch {
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const c = Math.hypot(A, B);
  const h = c < 1e-4 ? 0 : (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c, h: (h + 360) % 360, alpha };
}

function oklchToLinear({ l, c, h }: Oklch): Rgb {
  const A = c * Math.cos((h * Math.PI) / 180);
  const B = c * Math.sin((h * Math.PI) / 180);
  const l_ = l + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = l - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = l - 0.0894841775 * A - 1.291485548 * B;
  const L = l_ ** 3;
  const M = m_ ** 3;
  const S = s_ ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

/** Parse `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. */
export function parseHex(hex: string): Oklch {
  let value = hex.trim().replace(/^#/, "");
  if (value.length === 3 || value.length === 4) {
    value = [...value].map((ch) => ch + ch).join("");
  }
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(value)) {
    throw new Error(`Not a hex colour: ${hex}`);
  }
  const channel = (i: number) => Number.parseInt(value.slice(i, i + 2), 16) / 255;
  const alpha = value.length === 8 ? channel(6) : 1;
  return linearToOklch([toLinear(channel(0)), toLinear(channel(2)), toLinear(channel(4))], alpha);
}

const EPSILON = 1e-4;
const inGamut = (rgb: Rgb) => rgb.every((v) => v >= -EPSILON && v <= 1 + EPSILON);

/** Bring a colour inside sRGB by lowering chroma only, so lightness and hue stay put. */
export function toGamut(color: Oklch): Oklch {
  const l = clamp(color.l, 0, 1);
  if (inGamut(oklchToLinear({ ...color, l }))) return { ...color, l };
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinear({ ...color, l, c: mid }))) lo = mid;
    else hi = mid;
  }
  return { ...color, l, c: lo };
}

export function toHex(color: Oklch): string {
  const rgb = oklchToLinear(toGamut(color));
  const byte = (v: number) =>
    Math.round(clamp(fromLinear(clamp(v, 0, 1)), 0, 1) * 255)
      .toString(16)
      .padStart(2, "0");
  const alpha =
    color.alpha < 1
      ? Math.round(clamp(color.alpha, 0, 1) * 255)
          .toString(16)
          .padStart(2, "0")
      : "";
  return `#${rgb.map(byte).join("")}${alpha}`;
}

/** CSS `oklch()` with the precision shadcn uses. */
export function toCss(color: Oklch): string {
  const { l, c, h, alpha } = toGamut(color);
  const round = (v: number, digits: number) => Number(v.toFixed(digits));
  const hue = c < 0.0005 ? 0 : round(h, 3);
  const chroma = c < 0.0005 ? 0 : round(c, 3);
  const body = `${round(l, 3)} ${chroma} ${hue}`;
  return alpha < 1 ? `oklch(${body} / ${round(alpha * 100, 1)}%)` : `oklch(${body})`;
}

/** WCAG relative luminance, ignoring alpha. */
export function luminance(color: Oklch): number {
  const [r, g, b] = oklchToLinear(toGamut(color)).map((v) => clamp(v, 0, 1)) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1–21. */
export function contrast(a: Oklch, b: Oklch): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Interpolate in OKLab, which keeps mixes from going muddy or shifting hue. */
export function mix(from: Oklch, to: Oklch, amount: number): Oklch {
  const lab = (c: Oklch) => [
    c.l,
    c.c * Math.cos((c.h * Math.PI) / 180),
    c.c * Math.sin((c.h * Math.PI) / 180),
  ];
  const [l1, a1, b1] = lab(from) as [number, number, number];
  const [l2, a2, b2] = lab(to) as [number, number, number];
  const A = a1 + (a2 - a1) * amount;
  const B = b1 + (b2 - b1) * amount;
  const c = Math.hypot(A, B);
  const h = c < 1e-4 ? from.h : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return toGamut({
    l: l1 + (l2 - l1) * amount,
    c,
    h,
    alpha: from.alpha + (to.alpha - from.alpha) * amount,
  });
}

/**
 * Move `fg` lightness, keeping hue and as much chroma as sRGB allows, until it reaches `min`
 * contrast against `bg`. Picks whichever direction needs the smaller change. Returns `fg`
 * unchanged if it already passes.
 */
export function ensureContrast(fg: Oklch, bg: Oklch, min: number): Oklch {
  if (contrast(fg, bg) >= min) return fg;
  const candidates = [0, 1]
    .map((target) => searchLightness(fg, bg, min, target))
    .filter((c): c is Oklch => c !== undefined)
    .sort((a, b) => Math.abs(a.l - fg.l) - Math.abs(b.l - fg.l));
  return candidates[0] ?? (contrast(white, bg) > contrast(black, bg) ? white : black);
}

function searchLightness(fg: Oklch, bg: Oklch, min: number, target: number): Oklch | undefined {
  const at = (l: number) => toGamut({ ...fg, l });
  if (contrast(at(target), bg) < min) return undefined;
  let pass = target;
  let fail = fg.l;
  for (let i = 0; i < 30; i++) {
    const mid = (pass + fail) / 2;
    if (contrast(at(mid), bg) >= min) pass = mid;
    else fail = mid;
  }
  return at(pass);
}

export const white: Oklch = { l: 1, c: 0, h: 0, alpha: 1 };
export const black: Oklch = { l: 0, c: 0, h: 0, alpha: 1 };

/** The more readable of two text colours on `bg`. */
export function bestText(bg: Oklch, options: readonly Oklch[]): Oklch {
  return [...options].sort((a, b) => contrast(b, bg) - contrast(a, bg))[0] ?? white;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
