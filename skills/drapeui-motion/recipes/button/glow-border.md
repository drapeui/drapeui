---
name: glow-border
title: Glow border
category: button
summary: A border with a bright arc of the primary colour that travels slowly around it, with a soft glow behind.
---

# Glow border

A thin border in a faint primary tint, with a brighter arc that keeps travelling around it. A blurred copy behind it gives a soft halo. It turns slowly and draws the eye without blinking.

## Use it for

- One element that is new or special: a "Try the new editor" button, a featured pricing card, an AI prompt input.
- Not on more than one element per screen, and not on things people read for a long time.

## Build it

A wrapper. It pads its child by the border width and paints a rotating conic gradient behind it, so the child must have an opaque background. With an outline `Button`, add `border-transparent` and `bg-background`. The angle is a registered `@property`, so the arc turns smoothly. Works in server components.

<!-- source: components/motion/glow-border.tsx -->
```tsx
import type { CSSProperties, ReactNode } from "react";

/**
 * A thin border with a bright arc of the primary colour that travels slowly around it,
 * plus a soft glow behind. Wrap a button, an input group or a card whose background is opaque.
 */
const css = `
@property --drape-glow-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
@keyframes drape-glow-border { to { --drape-glow-angle: 360deg; } }
.drape-glow-border {
  --glow-color: var(--primary, #6366f1);
  position: relative;
  isolation: isolate;
  display: inline-flex;
  padding: var(--glow-width, 1.5px);
  border-radius: calc(var(--glow-radius, var(--radius, 0.625rem)) + var(--glow-width, 1.5px));
}
.drape-glow-border::before,
.drape-glow-border::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background:
    conic-gradient(
      from var(--drape-glow-angle, 120deg),
      transparent 0 55%,
      color-mix(in oklab, var(--glow-color) 60%, transparent) 75%,
      var(--glow-color) 88%,
      transparent 100%
    ),
    color-mix(in oklab, var(--glow-color) 22%, transparent);
  animation: drape-glow-border var(--glow-turn, 4s) linear infinite;
}
.drape-glow-border::after {
  filter: blur(var(--glow-blur, 10px));
  opacity: var(--glow-strength, 0.55);
}
@media (prefers-reduced-motion: reduce) {
  .drape-glow-border::before,
  .drape-glow-border::after {
    animation: none;
    --drape-glow-angle: 120deg;
  }
}
`;

interface GlowBorderProps {
  children: ReactNode;
  /** Time for one full turn, e.g. "4s". Slower reads calmer. */
  turn?: string;
  /** Border thickness, e.g. "1.5px". */
  width?: string;
  /** Corner radius of the child, so the border hugs it. Defaults to the theme's --radius. */
  radius?: string;
  /** Opacity of the soft glow behind, from 0 to 1. Use 0 for a border only. */
  strength?: number;
  className?: string;
}

export function GlowBorder({
  children,
  turn,
  width,
  radius,
  strength,
  className = "",
}: GlowBorderProps) {
  const style = {
    ...(turn ? { "--glow-turn": turn } : {}),
    ...(width ? { "--glow-width": width } : {}),
    ...(radius ? { "--glow-radius": radius } : {}),
    ...(strength !== undefined ? { "--glow-strength": strength } : {}),
  } as CSSProperties;
  return (
    <span className={`drape-glow-border ${className}`} style={style}>
      <style href="drapeui-glow-border" precedence="drapeui">
        {css}
      </style>
      {children}
    </span>
  );
}
```

```tsx
<GlowBorder>
  <Button variant="outline" className="border-transparent bg-background dark:bg-background">
    Try the new editor
  </Button>
</GlowBorder>

<GlowBorder radius="var(--radius-xl)" strength={0.3} className="block">
  <Card>…</Card>
</GlowBorder>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `turn` | `8s` | `4s` | `2.5s` |
| `width` | `1px` | `1.5px` | `2px` |
| `strength` | `0.3` | `0.55` | `0.7` |

- **Colour:** set `--glow-color` on the wrapper to use an accent instead of `--primary`.
- **Dark or neon designs:** raise `strength` and `--glow-blur` for a bigger halo. On light, minimal designs, set `strength` to `0` for a clean border only.
- **Cards:** pass the card's radius and add `className="block"`, so the wrapper fills its column.

## Accessibility

- The border is decoration only. It does not change the child's focus ring, hit area or layout.
- With reduced motion the arc stops at a fixed angle, so the border stays visible but still.
