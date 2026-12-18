---
name: loading-success
title: Loading to success
category: button
summary: A submit button that swaps its label for a spinner while it works, then a check mark, then the label again.
---

# Loading to success

When pressed, the label fades and shrinks away and a spinner takes its place. When the work finishes, a check mark pops in with a short label, holds for a moment, and the original label comes back. The button keeps the same width the whole time.

## Use it for

- Form submits and single actions that take a moment: "Send invite", "Save changes", "Subscribe".
- Not for actions that finish at once. A spinner that flashes for 50ms looks like a glitch.
- Not for long jobs with progress. Show a progress bar there.

## Build it

It renders the project's own `Button`. Pass the work as `action`, a function that returns a promise. The label, spinner and check mark sit in one grid cell, so the widest one sets the width and nothing shifts. If `action` throws, the label comes back without a check mark; show the error near the form.

<!-- source: components/motion/loading-success.tsx -->
```tsx
"use client";

import { Check, LoaderCircle } from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";

/**
 * A submit button that shows its work: the label gives way to a spinner while `action` runs,
 * then a check mark pops in, then the label comes back. All three share one grid cell,
 * so the button never changes width.
 */
const css = `
@keyframes drape-loading-success-spin { to { transform: rotate(1turn); } }
@keyframes drape-loading-success-pop {
  0% { transform: scale(0.4); }
  60% { transform: scale(var(--pop-scale, 1.25)); }
  100% { transform: scale(1); }
}
.drape-loading-success { display: inline-grid; place-items: center; }
.drape-loading-success > * {
  grid-area: 1 / 1;
  display: inline-flex;
  align-items: center;
  gap: inherit;
  transition:
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    transform var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    filter var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1));
}
.drape-loading-success > :not([data-on]) { opacity: 0; transform: scale(0.8); filter: blur(2px); }
.drape-loading-success > [data-phase="done"][data-on] svg { animation: drape-loading-success-pop var(--dui-duration-slow, 400ms) var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)); }
.drape-loading-success > [data-on] .drape-loading-success-spin { animation: drape-loading-success-spin 0.8s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .drape-loading-success > * { transition: opacity var(--dui-duration-fast, 120ms) linear; }
  .drape-loading-success > :not([data-on]) { transform: none; filter: none; }
  .drape-loading-success > [data-phase="done"] svg { animation: none; }
  .drape-loading-success > [data-on] .drape-loading-success-spin { animation-duration: 2.4s; }
}
`;

type Phase = "idle" | "pending" | "done";

type LoadingSuccessProps = Omit<ComponentProps<typeof Button>, "style" | "onClick"> & {
  style?: CSSProperties;
  /** The work to do. The spinner shows until it settles. */
  action: () => Promise<unknown>;
  /** Shown next to the check mark. */
  doneLabel?: ReactNode;
  /** How long the check mark stays, in ms. */
  hold?: number;
};

export function LoadingSuccess({
  action,
  children,
  doneLabel = "Done",
  hold = 1400,
  className = "",
  ...props
}: LoadingSuccessProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = async () => {
    if (phase !== "idle") return;
    setPhase("pending");
    try {
      await action();
      setPhase("done");
      timer.current = setTimeout(() => setPhase("idle"), hold);
    } catch {
      setPhase("idle");
    }
  };

  return (
    <Button {...props} className={className} aria-busy={phase === "pending"} onClick={run}>
      <style href="drapeui-loading-success" precedence="drapeui">
        {css}
      </style>
      <span className="drape-loading-success">
        <span
          data-phase="idle"
          data-on={phase === "idle" || undefined}
          aria-hidden={phase !== "idle"}
        >
          {children}
        </span>
        <span
          data-phase="pending"
          data-on={phase === "pending" || undefined}
          aria-hidden={phase !== "pending"}
        >
          <LoaderCircle className="drape-loading-success-spin" />
        </span>
        <span
          data-phase="done"
          data-on={phase === "done" || undefined}
          aria-hidden={phase !== "done"}
        >
          <Check /> {doneLabel}
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {phase === "pending" ? "Working" : phase === "done" ? doneLabel : ""}
      </span>
    </Button>
  );
}
```

```tsx
<LoadingSuccess action={() => saveProfile(form)} doneLabel="Saved">
  Save changes
</LoadingSuccess>
```

The component is a client component. If the page is a server component, pass a server action, or wrap it in a small client component that owns the action.

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `--pop-scale` | `1` | `1.25` | `1.4` |
| `hold` (ms) | `1800` | `1400` | `1100` |

- **Timing:** the swaps use `--dui-duration-base`, and the check mark pop uses `--dui-duration-slow` with `--dui-ease-spring`, so springy designs bounce and calm ones just appear.
- **Minimal designs:** set `doneLabel` to `null` for a check mark alone.
- **Make it match the outcome:** for a destructive action, swap `Check` for `Trash2` and use the destructive variant.

## Accessibility

- The button sets `aria-busy` while it works, and a polite live region says "Working", then the done label.
- A second press while it works is ignored, so the action does not run twice.
- With reduced motion the parts cross-fade without scaling or blur, the check mark does not pop, and the spinner turns slowly.
