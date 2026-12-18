import type { ResolvedDesign } from "./resolve.js";

/**
 * Component tokens drapeui applies to shadcn/ui components. Rules target shadcn's `data-slot`
 * attributes and are written outside any `@layer`, so they win over Tailwind utilities without
 * touching the user's component files.
 */
export interface ComponentStyle {
  /** Height in px. */
  height?: number;
  /** Horizontal padding, CSS. */
  paddingInline?: string;
  /** Full padding, CSS (cards use it for their spacing). */
  padding?: string;
  radius?: string;
  /** A CSS box-shadow, or `none`. drapeui extension, not in the DESIGN.md format. */
  shadow?: string;
  /** Border or ring width in px. drapeui extension. */
  borderWidth?: number;
  /** Border or ring colour, CSS. drapeui extension. */
  borderColor?: string;
  fontWeight?: number;
  letterSpacing?: string;
  /** The component token it came from. */
  from: string;
}

export type ComponentKind = "button" | "input" | "card" | "badge";
export type ComponentPlan = Partial<Record<ComponentKind, ComponentStyle>>;

/** Token names per kind, most specific first. */
const NAMES: Record<ComponentKind, RegExp[]> = {
  button: [/^button(-primary|-default)?$/, /^btn(-primary)?$/, /^button-/],
  input: [/^(input|text-?field|text-input|field)$/, /^(input|text-?field|field)-/],
  card: [/^card$/, /^card-/],
  badge: [/^(badge|chip|tag|pill)$/, /^(badge|chip|tag|pill)-/],
};

interface Dimension {
  type?: string;
  value: number;
  unit: string;
}

const isDimension = (v: unknown): v is Dimension =>
  typeof v === "object" && v !== null && typeof (v as Dimension).value === "number";

const px = (v: unknown): number | undefined => {
  if (isDimension(v)) {
    if (v.unit === "px") return v.value;
    if (v.unit === "rem" || v.unit === "em") return v.value * 16;
    return undefined;
  }
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const m = v.trim().match(/^(-?\d*\.?\d+)(px|rem|em)?$/);
    if (m) return Number(m[1]) * (m[2] === "rem" || m[2] === "em" ? 16 : 1);
  }
  return undefined;
};

const cssLength = (v: unknown): string | undefined => {
  if (isDimension(v)) return `${v.value}${v.unit}`;
  if (typeof v === "number") return `${v}px`;
  if (typeof v === "string" && /^[\d.\s a-z%-]+$/i.test(v.trim())) return v.trim();
  return undefined;
};

/** Anything that could break out of a declaration is refused. */
const safeShadow = (v: unknown): string | undefined => {
  if (typeof v !== "string") return undefined;
  const value = v.trim();
  if (value === "none") return "none";
  return /^[\w\s.,()#%/-]+$/.test(value) && !/[;{}]/.test(value) ? value : undefined;
};

export function mapComponents(design: ResolvedDesign): ComponentPlan {
  const components = [...design.system.components].map(([name, c]) => ({
    name: name.toLowerCase(),
    props:
      (c as { properties?: Map<string, unknown> }).properties ??
      (c as unknown as Map<string, unknown>),
  }));
  const plan: ComponentPlan = {};
  for (const kind of Object.keys(NAMES) as ComponentKind[]) {
    let found: (typeof components)[number] | undefined;
    for (const pattern of NAMES[kind]) {
      found = components.find((c) => pattern.test(c.name));
      if (found) break;
    }
    if (!found) continue;
    const style = read(found.props, kind, `components.${found.name}`);
    if (Object.keys(style).length > 1) plan[kind] = style;
  }
  return plan;
}

function read(props: Map<string, unknown>, kind: ComponentKind, from: string): ComponentStyle {
  const style: ComponentStyle = { from };
  const get = (name: string) => props.get(name);

  const height = px(get("height"));
  if (height !== undefined && height >= 16 && height <= 96 && kind !== "card")
    style.height = height;

  const padding = get("padding");
  const parts =
    typeof padding === "string"
      ? padding.trim().split(/\s+/)
      : isDimension(padding)
        ? [`${padding.value}${padding.unit}`]
        : [];
  if (parts.length > 0 && parts.every((p) => cssLength(p))) {
    if (kind === "button" || kind === "input")
      style.paddingInline = (parts[1] ?? parts[0]) as string;
    else style.padding = parts.join(" ");
  }

  const radius = get("rounded");
  const r = px(radius);
  if (r !== undefined && r >= 0) style.radius = r >= 48 ? "9999px" : `${r}px`;

  const shadow = safeShadow(get("shadow") ?? get("boxShadow") ?? get("elevation"));
  if (shadow) style.shadow = shadow;
  const border = px(get("borderWidth"));
  if (border !== undefined && border >= 0 && border <= 8) style.borderWidth = border;
  // A colour token, or a theme variable such as `var(--foreground)` that follows light and dark mode.
  const borderColor = get("borderColor") as { hex?: unknown } | string | undefined;
  if (typeof borderColor === "string" && /^var\(--[\w-]+\)$/.test(borderColor.trim())) {
    style.borderColor = borderColor.trim();
  } else if (
    borderColor &&
    typeof borderColor === "object" &&
    typeof borderColor.hex === "string" &&
    /^#[0-9a-f]{3,8}$/i.test(borderColor.hex)
  ) {
    style.borderColor = borderColor.hex;
  }

  const type = get("typography") as { fontWeight?: unknown; letterSpacing?: unknown } | undefined;
  if (type && typeof type === "object" && (kind === "button" || kind === "badge")) {
    if (typeof type.fontWeight === "number") style.fontWeight = type.fontWeight;
    const ls = cssLength(type.letterSpacing);
    if (ls) style.letterSpacing = ls;
  }
  return style;
}

/** Heights of the project's button sizes, read from its button.tsx. */
export interface ButtonSizes {
  /** The default size's class, e.g. `h-8`. */
  default: string;
  /** Every size class with its Tailwind spacing units, e.g. `{ "h-8": 8, "h-7": 7, "size-8": 8 }`. */
  classes: Record<string, number>;
}

/** Read the size variants from a shadcn button.tsx. */
export function readButtonSizes(source: string): ButtonSizes | undefined {
  const block = source.match(/\bsize:\s*\{([\s\S]*?)\n\s*\},?\s*\n/)?.[1];
  if (!block) return undefined;
  const classes: Record<string, number> = {};
  let defaultClass: string | undefined;
  for (const m of block.matchAll(/(["']?[\w-]+["']?)\s*:\s*\n?\s*["'`]([^"'`]*)["'`]/g)) {
    const name = (m[1] as string).replace(/["']/g, "");
    const cls = (m[2] as string).match(/(?:^|\s)((?:h|size)-(\d+(?:\.\d+)?))(?=\s|$)/);
    if (!cls) continue;
    classes[cls[1] as string] = Number(cls[2]);
    if (name === "default") defaultClass = cls[1];
  }
  return defaultClass ? { default: defaultClass, classes } : undefined;
}

const round = (n: number) => Math.round(n);

export function renderComponentCss(
  plan: ComponentPlan,
  options: { buttonSizes?: ButtonSizes | undefined } = {},
): string {
  const rules: string[] = [];
  const rule = (selector: string, decls: Array<string | false | 0 | undefined>) => {
    const body = decls.filter((d): d is string => typeof d === "string" && d !== "");
    if (body.length) rules.push(`${selector} {\n${body.map((d) => `  ${d};`).join("\n")}\n}`);
  };
  /** Tailwind composes rings and shadows into one box-shadow; keep its parts, swap the shadow. */
  const shadow = (s: ComponentStyle) =>
    s.shadow &&
    `box-shadow: var(--tw-inset-shadow, 0 0 #0000), var(--tw-inset-ring-shadow, 0 0 #0000), var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), ${s.shadow === "none" ? "0 0 #0000" : s.shadow}`;
  const border = (selector: string, s: ComponentStyle) => {
    if (s.borderWidth === undefined && !s.borderColor) return;
    rule(selector, [
      s.borderWidth !== undefined && `border-width: ${s.borderWidth}px`,
      s.borderColor && `border-color: ${s.borderColor}`,
    ]);
    // Some shadcn styles draw the outline as a 1px ring instead of a border.
    const ring = selector
      .split(", ")
      .map((part) => `${part}[class~="ring-1"]`)
      .join(", ");
    rule(ring, [
      s.borderWidth === 0
        ? "--tw-ring-shadow: 0 0 #0000"
        : s.borderWidth !== undefined &&
          `--tw-ring-shadow: 0 0 0 ${s.borderWidth}px var(--tw-ring-color, currentcolor)`,
      s.borderColor && `--tw-ring-color: ${s.borderColor}`,
    ]);
  };

  const b = plan.button;
  if (b) {
    rule('[data-slot="button"]', [
      b.radius && `border-radius: ${b.radius}`,
      b.fontWeight && `font-weight: ${b.fontWeight}`,
      b.letterSpacing && `letter-spacing: ${b.letterSpacing}`,
    ]);
    // Depth goes on solid and outlined buttons; ghost and link buttons stay flat.
    const solid =
      '[data-slot="button"].bg-primary, [data-slot="button"].bg-secondary, [data-slot="button"].border-border';
    rule(solid, [shadow(b)]);
    border(solid, b);
    const sizes = options.buttonSizes;
    if (b.height && sizes) {
      const base = sizes.classes[sizes.default] as number;
      for (const [cls, units] of Object.entries(sizes.classes)) {
        const h = round((b.height * units) / base);
        const square = cls.startsWith("size-");
        rule(`[data-slot="button"].${cls.replace(".", "\\.")}`, [
          `height: ${h}px`,
          square && `width: ${h}px`,
          !square && units >= base && b.paddingInline && `padding-inline: ${b.paddingInline}`,
        ]);
      }
    } else if (b.paddingInline && sizes) {
      rule(`[data-slot="button"].${sizes.default}`, [`padding-inline: ${b.paddingInline}`]);
    }
  }

  const i = plan.input;
  if (i) {
    const fields = '[data-slot="input"], [data-slot="select-trigger"]:not([data-size="sm"])';
    rule(fields, [
      i.height && `height: ${i.height}px`,
      i.paddingInline && `padding-inline: ${i.paddingInline}`,
      i.radius && `border-radius: ${i.radius}`,
      shadow(i),
    ]);
    rule('[data-slot="textarea"]', [i.radius && `border-radius: ${i.radius}`, shadow(i)]);
    border('[data-slot="input"], [data-slot="textarea"], [data-slot="select-trigger"]', i);
  }

  const c = plan.card;
  if (c) {
    rule('[data-slot="card"]', [c.radius && `border-radius: ${c.radius}`, shadow(c)]);
    if (c.padding)
      rule('[data-slot="card"]:not([data-size="sm"])', [
        `--card-spacing: ${c.padding.split(" ")[0]}`,
      ]);
    border('[data-slot="card"]', c);
  }

  const g = plan.badge;
  if (g) {
    rule('[data-slot="badge"]', [
      g.radius && `border-radius: ${g.radius}`,
      g.padding && `padding: ${g.padding}`,
      g.height && `height: ${g.height}px`,
      g.fontWeight && `font-weight: ${g.fontWeight}`,
      g.letterSpacing && `letter-spacing: ${g.letterSpacing}`,
      shadow(g),
    ]);
    border('[data-slot="badge"]', g);
  }

  if (rules.length === 0) return "";
  return `/* Components: sizes, corners and depth from the design's component tokens */\n${rules.join("\n")}\n`;
}
