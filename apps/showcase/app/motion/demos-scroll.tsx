import { BarChart3, Bell, Calendar, Inbox, Lock, Users } from "lucide-react";
import { Parallax } from "@/components/motion/parallax";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { StaggerList } from "@/components/motion/stagger-list";
import type { Recipe } from "./demo";

const features = [
  { icon: Inbox, title: "One inbox", text: "Every request lands in the same place." },
  { icon: Users, title: "Shared by default", text: "Your team sees what you see." },
  { icon: Calendar, title: "Plans that move", text: "Drag a date and the rest follows." },
  { icon: Bell, title: "Quiet alerts", text: "Only the things that need you." },
  { icon: Lock, title: "Private notes", text: "Some thoughts stay yours." },
];

const tiles = [
  { icon: Inbox, label: "Inbox" },
  { icon: Users, label: "Team" },
  { icon: Calendar, label: "Plans" },
  { icon: BarChart3, label: "Reports" },
  { icon: Bell, label: "Alerts" },
  { icon: Lock, label: "Vault" },
];

/** A small scrolling window, so scroll effects can play inside the stage. */
const box = "mx-auto h-44 max-w-sm overflow-y-auto rounded-xl border bg-background";

export const scrollRecipes: Recipe[] = [
  {
    slug: "reveal-on-scroll",
    title: "Reveal on scroll",
    category: "scroll",
    prompt: "Fade the feature cards in as I scroll down to them",
    demo: (
      <div className={`${box} space-y-3 p-4`}>
        <p className="text-center text-xs text-muted-foreground">Scroll inside ↓</p>
        {features.map((f, i) => (
          <RevealOnScroll
            key={f.title}
            index={i < 2 ? i : 0}
            className="flex items-start gap-3 rounded-lg border bg-card p-3"
          >
            <f.icon className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-medium">{f.title}</p>
              <p className="text-xs text-muted-foreground">{f.text}</p>
            </div>
          </RevealOnScroll>
        ))}
      </div>
    ),
  },
  {
    slug: "stagger-list",
    title: "Stagger list",
    category: "scroll",
    prompt: "Make the grid of integrations pop in one after another when it comes into view",
    demo: (
      <StaggerList
        className="mx-auto grid max-w-sm grid-cols-3 gap-3"
        stagger="60ms"
        itemClassName="flex flex-col items-center gap-2 rounded-xl border bg-card p-3 shadow-xs"
      >
        {tiles.map((t) => (
          <div key={t.label} className="contents">
            <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <t.icon className="size-4" />
            </span>
            <span className="text-xs font-medium">{t.label}</span>
          </div>
        ))}
      </StaggerList>
    ),
  },
  {
    slug: "parallax",
    title: "Parallax",
    category: "scroll",
    prompt: "Add a subtle parallax to the hero shapes as the page scrolls",
    demo: (
      <div className={box}>
        <p className="py-6 text-center text-xs text-muted-foreground">Scroll inside ↓</p>
        <div className="relative mx-4 grid h-48 place-items-center overflow-clip rounded-lg bg-muted">
          <Parallax offset={70} className="absolute inset-0">
            <span className="absolute -top-6 -left-6 size-28 rounded-full bg-chart-1/60" />
            <span className="absolute -right-4 bottom-2 size-24 rounded-full bg-chart-2/40" />
          </Parallax>
          <Parallax offset={30} className="absolute inset-0">
            <span className="absolute top-8 right-10 size-12 rounded-lg bg-primary/20" />
            <span className="absolute bottom-6 left-12 size-8 rounded-full bg-primary/30" />
          </Parallax>
          <Parallax offset={-20}>
            <p className="font-heading text-2xl font-bold">Depth, quietly</p>
          </Parallax>
        </div>
        <p className="py-10 text-center text-xs text-muted-foreground">
          Back layers drift slower than the text.
        </p>
      </div>
    ),
  },
  {
    slug: "scroll-progress",
    title: "Scroll progress",
    category: "scroll",
    prompt: "Put a thin reading-progress bar at the top of blog posts",
    demo: (
      <div className={box}>
        <ScrollProgress scroller="parent" />
        <article className="space-y-3 p-4 text-sm">
          <h3 className="font-heading text-lg font-semibold">A short note on reading</h3>
          {[
            "The bar at the top fills as you move through the page.",
            "It's driven by the scroll position itself, so it never lags behind your thumb.",
            "Readers get a quiet sense of how much is left, without a number to count.",
            "On a real page it sits fixed at the top of the window.",
            "Keep it thin. It's a hint, not a headline.",
            "That's the end. The bar should be full now.",
          ].map((line) => (
            <p key={line} className="text-muted-foreground">
              {line}
            </p>
          ))}
        </article>
      </div>
    ),
  },
];
