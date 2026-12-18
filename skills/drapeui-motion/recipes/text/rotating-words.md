---
name: rotating-words
title: Rotating words
category: text
summary: One word in a sentence cycles through alternatives, each sliding up into place.
---

# Rotating words

One word in a headline keeps changing: "Interfaces that feel *calm*", then *crisp*, then *alive*. The old word fades up and out while the new one rises in from below and sharpens from a slight blur.

## Use it for

- A hero headline where one word can honestly be several things: audiences, use cases, qualities.
- Not for the only place a key message appears, because most visitors see just the first word. Not for more than one element per screen.

## Build it

A client component. All the words are stacked in one grid cell, so the slot is as wide as the longest word and the rest of the line never moves. A timer moves the current word on; keyframes play the exit and the entrance.

<!-- source: components/motion/rotating-words.tsx -->
```tsx
"use client";

import { type CSSProperties, useEffect, useState } from "react";

/**
 * One word in a sentence that cycles through alternatives. Each new word slides up into
 * place as the old one leaves. The slot is as wide as the longest word, so the line holds still.
 */
const css = `
@keyframes drape-rotating-words-in {
  from {
    opacity: 0;
    transform: translateY(var(--rotate-distance, 0.55em));
    filter: blur(var(--rotate-blur, 4px));
  }
}
@keyframes drape-rotating-words-out {
  to {
    opacity: 0;
    transform: translateY(calc(var(--rotate-distance, 0.55em) * -1));
    filter: blur(var(--rotate-blur, 4px));
  }
}
.drape-rotating-words-word {
  grid-area: 1 / 1;
  opacity: 0;
}
.drape-rotating-words-word[data-state="current"] {
  opacity: 1;
}
.drape-rotating-words[data-started] [data-state="current"] {
  animation: drape-rotating-words-in var(--dui-duration-slow, 420ms)
    var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) both;
}
.drape-rotating-words [data-state="leaving"] {
  animation: drape-rotating-words-out var(--dui-duration-base, 220ms)
    var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1)) both;
}
`;

interface RotatingWordsProps {
  words: string[];
  /** Time each word stays, in ms. */
  interval?: number;
  className?: string;
  /** Where shorter words sit inside the slot. */
  align?: "start" | "center" | "end";
}

export function RotatingWords({
  words,
  interval = 2200,
  className = "",
  align = "start",
}: RotatingWordsProps) {
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const count = words.length;

  useEffect(() => {
    if (count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setStarted(true);
      setIndex((i) => (i + 1) % count);
    }, interval);
    return () => clearInterval(id);
  }, [count, interval]);

  const previous = (index - 1 + count) % count;

  return (
    <span className={`whitespace-nowrap ${className}`}>
      <span className="sr-only">{words[0]}</span>
      <span
        aria-hidden
        className="drape-rotating-words inline-grid"
        data-started={started ? "" : undefined}
        style={{ justifyItems: align } as CSSProperties}
      >
        <style href="drapeui-rotating-words" precedence="drapeui">
          {css}
        </style>
        {words.map((word, i) => (
          <span
            key={word}
            className="drape-rotating-words-word"
            data-state={i === index ? "current" : started && i === previous ? "leaving" : undefined}
          >
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}
```

```tsx
<h1>
  Interfaces that feel <RotatingWords words={["calm", "crisp", "alive"]} className="text-primary" />
</h1>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `interval` (ms) | `3000` | `2200` | `1800` |
| `--rotate-distance` | `0.3em` | `0.55em` | `0.8em` |
| `--rotate-blur` | `0px` | `4px` | `2px` |

- **Timing:** the entrance uses `--dui-ease-spring` and the exit `--dui-ease-out`, so springy designs overshoot as the word lands.
- **Placement:** works best as the last word of a centred line, where the reserved space is least visible. Mid-sentence, set `align="center"`.
- **Bold designs:** give the word its own colour or a highlighter background.

## Accessibility

- Screen readers read the sentence once with the first word. The rotating words are `aria-hidden`, so they don't announce every change.
- With reduced motion the first word stays put.
- It runs forever, so keep it to one per page and away from text people need to read.
