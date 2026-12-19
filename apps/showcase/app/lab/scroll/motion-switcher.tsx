"use client";

import { useEffect, useState } from "react";

// The motion characters' token values, as @drapeui/core's MOTION_PRESETS defines them.
const PRESETS = {
  calm: {
    fast: 120,
    base: 200,
    slow: 320,
    ease: "cubic-bezier(0.25, 1, 0.5, 1)",
    stagger: 30,
    distance: 4,
  },
  lively: {
    fast: 100,
    base: 180,
    slow: 300,
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    stagger: 40,
    distance: 8,
  },
  springy: {
    fast: 110,
    base: 220,
    slow: 450,
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    stagger: 50,
    distance: 14,
  },
} as const;
type Name = keyof typeof PRESETS;

const toCss = (n: Name) => {
  const v = PRESETS[n];
  return `:root{--dui-duration-fast:${v.fast}ms;--dui-duration-base:${v.base}ms;--dui-duration-slow:${v.slow}ms;--dui-ease-out:${v.ease};--dui-stagger:${v.stagger}ms;--dui-enter-distance:${v.distance}px}`;
};

/** Lets a person feel each pattern in the three motion characters. Lab only. */
export function MotionSwitcher() {
  const [name, setName] = useState<Name>("lively");
  useEffect(() => {
    const saved = localStorage.getItem("lab-motion");
    if (saved && saved in PRESETS) setName(saved as Name);
  }, []);
  useEffect(() => {
    localStorage.setItem("lab-motion", name);
  }, [name]);
  return (
    <div className="fixed bottom-6 left-6 z-50 flex gap-1 rounded-full border bg-background/90 p-1 text-sm shadow-lg backdrop-blur">
      <style>{toCss(name)}</style>
      {(Object.keys(PRESETS) as Name[]).map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={n === name}
          onClick={() => setName(n)}
          className={`rounded-full px-3 py-1 ${
            n === name ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
