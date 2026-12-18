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
