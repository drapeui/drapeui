import { Aurora } from "@/components/motion/aurora";
import { Grain } from "@/components/motion/grain";
import { GridPattern } from "@/components/motion/grid-pattern";
import { Button } from "@/components/ui/button";
import type { Recipe } from "./demo";

/** A hero-sized panel that background layers sit behind. */
const panel = "relative isolate grid h-44 place-items-center overflow-hidden rounded-xl border";

export const backgroundRecipes: Recipe[] = [
  {
    slug: "aurora",
    title: "Aurora",
    category: "background",
    prompt: "Put a soft, slowly moving glow of our brand colours behind the hero",
    wide: true,
    demo: (
      <div className={`${panel} bg-background`}>
        <Aurora opacity={0.55} duration="12s" />
        <div className="space-y-3 text-center">
          <p className="font-heading text-3xl font-bold tracking-tight">Quietly alive</p>
          <p className="text-sm text-muted-foreground">Colour that drifts, never distracts.</p>
          <Button size="sm">Get started</Button>
        </div>
      </div>
    ),
  },
  {
    slug: "grain",
    title: "Grain",
    category: "background",
    prompt: "Add a subtle film-grain texture to the hero so it feels less flat",
    demo: (
      <div className="grid grid-cols-2 gap-3">
        {[false, true].map((on) => (
          <div
            key={String(on)}
            className={`${panel} bg-linear-to-br from-primary to-chart-3 text-primary-foreground`}
          >
            {on && <Grain strength={0.4} animated />}
            <span className="text-sm font-medium">{on ? "With grain" : "Flat"}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    slug: "grid-pattern",
    title: "Grid pattern",
    category: "background",
    prompt: "Give the hero a faint grid background that fades out at the edges",
    demo: (
      <div className="grid grid-cols-2 gap-3">
        <div className={`${panel} bg-background`}>
          <GridPattern pan="5s" />
          <span className="text-sm font-medium">Lines, panning</span>
        </div>
        <div className={`${panel} bg-background`}>
          <GridPattern variant="dots" cell={16} />
          <span className="text-sm font-medium">Dots</span>
        </div>
      </div>
    ),
  },
];
