import type { ResolvedDesign } from "../resolve.js";

/** Tailwind v4's text steps and their default sizes in px. */
export const TEXT_STEPS = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
  "5xl": 48,
  "6xl": 60,
  "7xl": 72,
  "8xl": 96,
  "9xl": 128,
} as const;

export type TextStep = keyof typeof TEXT_STEPS;

export interface TextStyle {
  /** CSS values, ready to write. Each is optional: a missing one keeps Tailwind's default. */
  size?: string;
  lineHeight?: string;
  letterSpacing?: string;
  weight?: number;
  /** The typography token the style came from, or `heading` for the heading character. */
  from: string;
}

export interface TypeScale {
  steps: Partial<Record<TextStep, TextStyle>>;
}

const BODY = /^(body|text|paragraph|copy|base)/;
const SMALL = /^(label|caption|small|meta|ui)/;
const HEADING = /^(display|headline|heading|title|h[1-6]\b|hero)/;
const HEADING_STEPS: TextStep[] = ["xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl", "8xl", "9xl"];
/** Steps big enough to be headings; they take the heading character when no token sets them. */
const CHARACTER_STEPS: TextStep[] = ["2xl", "3xl", "4xl", "5xl", "6xl", "7xl", "8xl", "9xl"];

interface Dimension {
  value: number;
  unit: string;
}

interface Token {
  name: string;
  px: number;
  lineHeight?: string;
  letterSpacing?: string;
  weight?: number;
}

const toPx = (d: Dimension | undefined): number | undefined => {
  if (!d || typeof d.value !== "number") return undefined;
  if (d.unit === "px") return d.value;
  if (d.unit === "rem" || d.unit === "em") return d.value * 16;
  return undefined;
};

const rem = (px: number) => `${Number((px / 16).toFixed(4))}rem`;

const css = (d: Dimension | undefined): string | undefined => {
  if (!d || typeof d.value !== "number") return undefined;
  return `${d.value}${d.unit}`;
};

/**
 * Map a design's typography tokens onto Tailwind's text steps: body text sets `text-base`, a
 * label sets `text-sm`, and each heading token sets the step nearest its size. Bigger steps
 * that no token sets take the largest heading's line height, letter spacing and weight, so
 * every big number and title in the app shares the design's heading character.
 */
export function mapTypeScale(design: ResolvedDesign): TypeScale {
  const tokens: Token[] = [];
  for (const [name, t] of design.system.typography) {
    const px = toPx(t.fontSize as Dimension | undefined);
    if (px === undefined || px <= 0 || px > 200) continue;
    const lh = t.lineHeight as Dimension | undefined;
    const lineHeight =
      lh && typeof lh.value === "number"
        ? lh.unit === ""
          ? String(lh.value)
          : css(lh)
        : undefined;
    const token: Token = { name: name.toLowerCase(), px };
    if (lineHeight) token.lineHeight = lineHeight;
    const ls = css(t.letterSpacing as Dimension | undefined);
    if (ls) token.letterSpacing = ls;
    if (typeof t.fontWeight === "number") token.weight = t.fontWeight;
    tokens.push(token);
  }

  const steps: TypeScale["steps"] = {};
  const style = (t: Token): TextStyle => ({
    size: rem(t.px),
    ...(t.lineHeight ? { lineHeight: t.lineHeight } : {}),
    ...(t.letterSpacing ? { letterSpacing: t.letterSpacing } : {}),
    ...(t.weight ? { weight: t.weight } : {}),
    from: `typography.${t.name}`,
  });

  const body = pickMiddle(tokens.filter((t) => BODY.test(t.name) && t.px >= 13 && t.px <= 22));
  if (body) {
    // Body weight stays with the font, not the step: text-base is used for bold text too.
    const { weight: _, ...rest } = style(body);
    steps.base = rest;
  }
  const small = pickMiddle(tokens.filter((t) => SMALL.test(t.name) && t.px >= 11 && t.px <= 15));
  if (small) {
    const { weight: _, ...rest } = style(small);
    steps.sm = rest;
  }

  const headings = tokens
    .filter((t) => HEADING.test(t.name) && t.px >= 18)
    .sort((a, b) => b.px - a.px);
  for (const t of headings) {
    const step = nearestStep(
      t.px,
      HEADING_STEPS.filter((s) => !steps[s]),
    );
    if (step) steps[step] = style(t);
  }

  const lead = headings[0];
  if (lead && (lead.lineHeight || lead.letterSpacing || lead.weight)) {
    for (const step of CHARACTER_STEPS) {
      if (steps[step]) continue;
      steps[step] = {
        ...(lead.lineHeight ? { lineHeight: lead.lineHeight } : {}),
        ...(lead.letterSpacing ? { letterSpacing: lead.letterSpacing } : {}),
        ...(lead.weight ? { weight: lead.weight } : {}),
        from: "heading",
      };
    }
  }
  return { steps };
}

/** Prefer a token named md / base / regular; otherwise the middle size. */
function pickMiddle(list: Token[]): Token | undefined {
  const named = list.find((t) => /(^|-)(md|m|base|regular|default)$/.test(t.name));
  if (named) return named;
  const sorted = [...list].sort((a, b) => a.px - b.px);
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

function nearestStep(px: number, candidates: TextStep[]): TextStep | undefined {
  let best: TextStep | undefined;
  let distance = Number.POSITIVE_INFINITY;
  for (const step of candidates) {
    const d = Math.abs(Math.log(px / TEXT_STEPS[step]));
    if (d < distance) {
      best = step;
      distance = d;
    }
  }
  // More than ~25% away from every free step: leave the scale alone rather than distort it.
  return distance <= Math.log(1.25) ? best : undefined;
}

export function renderTypeScaleCss(scale: TypeScale): string {
  const lines: string[] = [];
  for (const step of Object.keys(TEXT_STEPS) as TextStep[]) {
    const s = scale.steps[step];
    if (!s) continue;
    if (s.size) lines.push(`  --text-${step}: ${s.size};`);
    if (s.lineHeight) lines.push(`  --text-${step}--line-height: ${s.lineHeight};`);
    if (s.letterSpacing) lines.push(`  --text-${step}--letter-spacing: ${s.letterSpacing};`);
    if (s.weight) lines.push(`  --text-${step}--font-weight: ${s.weight};`);
  }
  if (lines.length === 0) return "";
  return `/* Type scale */\n@theme {\n${lines.join("\n")}\n}\n`;
}
