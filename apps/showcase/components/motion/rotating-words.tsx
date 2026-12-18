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
