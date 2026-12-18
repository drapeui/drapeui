"use client";

import { RotateCcw } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface Recipe {
  /** File name in components/motion and skills/drapeui-motion/recipes. */
  slug: string;
  title: string;
  category: "text" | "button" | "card" | "scroll" | "background";
  /** What you'd say to your coding agent to get this. */
  prompt: string;
  demo: ReactNode;
  /** Dark stage for effects that need a dark background to show. */
  wide?: boolean;
}

/** One recipe on the gallery page: a stage, the prompt, and a replay button. */
export function Demo({ recipe }: { recipe: Recipe }) {
  const [run, setRun] = useState(0);
  return (
    <figure
      id={recipe.slug}
      className={`flex flex-col overflow-hidden rounded-xl border bg-card ${recipe.wide ? "md:col-span-2" : ""}`}
    >
      <div className="relative grid min-h-56 place-items-center overflow-hidden bg-muted/40 p-8">
        <div key={run} className="w-full">
          {recipe.demo}
        </div>
      </div>
      <figcaption className="flex items-start justify-between gap-4 border-t p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-medium">{recipe.title}</span>
            <Badge variant="secondary">{recipe.category}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">“{recipe.prompt}”</p>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Replay" onClick={() => setRun(run + 1)}>
          <RotateCcw />
        </Button>
      </figcaption>
    </figure>
  );
}
