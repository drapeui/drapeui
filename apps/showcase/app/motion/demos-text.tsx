import { CountUp } from "@/components/motion/count-up";
import { RotatingWords } from "@/components/motion/rotating-words";
import { Scramble } from "@/components/motion/scramble";
import { Shine } from "@/components/motion/shine";
import { SplitReveal } from "@/components/motion/split-reveal";
import { Typewriter } from "@/components/motion/typewriter";
import type { Recipe } from "./demo";

export const textRecipes: Recipe[] = [
  {
    slug: "split-reveal",
    title: "Split reveal",
    category: "text",
    prompt: "Make the hero headline rise in word by word",
    demo: (
      <div className="space-y-3 text-center">
        <SplitReveal text="Ship your ideas faster" className="font-heading text-4xl font-bold" />
        <SplitReveal
          text="Letter by letter, if you like"
          by="letter"
          as="p"
          stagger="18ms"
          delay="300ms"
          className="text-muted-foreground"
        />
      </div>
    ),
  },
  {
    slug: "count-up",
    title: "Count up",
    category: "text",
    prompt: "Make the stats count up when they scroll into view",
    demo: (
      <dl className="grid grid-cols-3 gap-6 text-center">
        {[
          { label: "Revenue", value: 48200, prefix: "$" },
          { label: "Uptime", value: 99.98, decimals: 2, suffix: "%" },
          { label: "Teams", value: 1250, suffix: "+" },
        ].map(({ label, ...number }) => (
          <div key={label} className="flex flex-col-reverse gap-1">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-heading text-3xl font-bold">
              <CountUp {...number} />
            </dd>
          </div>
        ))}
      </dl>
    ),
  },
  {
    slug: "rotating-words",
    title: "Rotating words",
    category: "text",
    prompt: "Cycle the last word of the headline through a few alternatives",
    demo: (
      <p className="text-center font-heading text-4xl font-bold">
        Interfaces that feel{" "}
        <RotatingWords words={["calm", "crisp", "alive", "yours"]} className="text-primary" />
      </p>
    ),
  },
  {
    slug: "typewriter",
    title: "Typewriter",
    category: "text",
    prompt: "Type out the search placeholder ideas one after another",
    demo: (
      <div className="mx-auto flex max-w-sm items-center gap-3 rounded-lg border bg-background px-4 py-3 shadow-sm">
        <span className="text-muted-foreground">Ask for</span>
        <Typewriter
          loop
          lines={["a pricing page", "a calmer dashboard", "dark mode that works"]}
          className="font-medium"
        />
      </div>
    ),
  },
  {
    slug: "scramble",
    title: "Scramble",
    category: "text",
    prompt: "Make the label decode from random characters, and again on hover",
    demo: (
      <div className="flex flex-col items-center gap-3">
        <Scramble
          text="ACCESS GRANTED"
          as="p"
          className="font-mono text-3xl font-bold tracking-widest"
        />
        <Scramble
          text="Hover to decode again"
          trigger="hover"
          as="p"
          className="cursor-default font-mono text-sm text-muted-foreground"
        />
      </div>
    ),
  },
  {
    slug: "shine",
    title: "Shine",
    category: "text",
    prompt: "Add a soft light sweep across the hero headline",
    demo: (
      <div className="space-y-2 text-center">
        <Shine as="h3" className="font-heading text-4xl font-bold">
          Made to be noticed
        </Shine>
        <p className="text-sm text-muted-foreground">
          <Shine loop>Sweeps again every few seconds</Shine>
        </p>
      </div>
    ),
  },
];
