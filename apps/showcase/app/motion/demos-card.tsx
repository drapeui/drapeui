import { ArrowUpRight, Layers, Sparkles, Zap } from "lucide-react";
import { Flip } from "@/components/motion/flip";
import { Lift } from "@/components/motion/lift";
import { Spotlight } from "@/components/motion/spotlight";
import { Tilt } from "@/components/motion/tilt";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Recipe } from "./demo";

const features = [
  { icon: Zap, title: "Fast", text: "Ships in one command." },
  { icon: Layers, title: "Layered", text: "Tokens all the way down." },
  { icon: Sparkles, title: "Polished", text: "Motion that fits." },
];

export const cardRecipes: Recipe[] = [
  {
    slug: "tilt",
    title: "Tilt",
    category: "card",
    prompt: "Make the pricing card tilt toward the mouse with a little glare",
    demo: (
      <div className="flex justify-center">
        <Tilt>
          <Card className="w-72">
            <CardHeader>
              <CardDescription>Pro plan</CardDescription>
              <CardTitle className="text-3xl font-bold">
                $24<span className="text-base font-normal text-muted-foreground">/mo</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Badge>Unlimited projects</Badge>
              <Badge variant="secondary">Priority support</Badge>
            </CardContent>
          </Card>
        </Tilt>
      </div>
    ),
  },
  {
    slug: "spotlight",
    title: "Spotlight",
    category: "card",
    prompt: "Add a soft light that follows the cursor across the feature cards",
    demo: (
      <div className="mx-auto grid max-w-lg grid-cols-3 gap-3">
        {features.map(({ icon: Icon, title, text }) => (
          <Spotlight key={title} radius={140}>
            <CardHeader>
              <Icon className="mb-2 size-5 text-primary" />
              <CardTitle>{title}</CardTitle>
              <CardDescription>{text}</CardDescription>
            </CardHeader>
          </Spotlight>
        ))}
      </div>
    ),
  },
  {
    slug: "lift",
    title: "Lift",
    category: "card",
    prompt: "Make the blog cards lift up a little when I hover them",
    demo: (
      <div className="flex justify-center">
        <Lift>
          <Card className="relative w-72 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50">
            <CardHeader>
              <CardDescription>Guide · 4 min read</CardDescription>
              <CardTitle>
                {/* The link's ::after covers the whole card, so the card is one big target. */}
                <a href="#lift" className="outline-none after:absolute after:inset-0">
                  Designing with motion tokens
                </a>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-1 text-muted-foreground">
              Read the guide <ArrowUpRight className="size-4" />
            </CardContent>
          </Card>
        </Lift>
      </div>
    ),
  },
  {
    slug: "flip",
    title: "Flip",
    category: "card",
    prompt: "Make the team cards flip over on click to show a short bio",
    demo: (
      <div className="flex justify-center">
        <Flip
          front={
            <span className="flex size-full flex-col items-center justify-center gap-3 rounded-[inherit] bg-card ring-1 ring-foreground/10">
              <span className="grid size-14 place-items-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
                AK
              </span>
              <span className="font-heading font-medium">Ada Kaya</span>
              <span className="text-xs text-muted-foreground">Click to flip</span>
            </span>
          }
          back={
            <span className="flex size-full flex-col justify-center gap-2 rounded-[inherit] bg-primary p-6 text-primary-foreground">
              <span className="font-heading font-medium">Design engineer</span>
              <span className="text-sm opacity-80">
                Builds the motion system and writes the recipes. Likes springs, dislikes bounce.
              </span>
            </span>
          }
        />
      </div>
    ),
  },
];
