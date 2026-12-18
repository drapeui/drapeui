import { Demo, type Recipe } from "./demo";
import { backgroundRecipes } from "./demos-background";
import { buttonRecipes } from "./demos-button";
import { cardRecipes } from "./demos-card";
import { scrollRecipes } from "./demos-scroll";
import { textRecipes } from "./demos-text";

const groups: Array<{ title: string; text: string; recipes: Recipe[] }> = [
  { title: "Text", text: "Headlines, numbers and words that move.", recipes: textRecipes },
  { title: "Buttons", text: "Calls to action that answer the pointer.", recipes: buttonRecipes },
  { title: "Cards", text: "Surfaces with depth and response.", recipes: cardRecipes },
  { title: "Scroll", text: "Things that arrive as you read.", recipes: scrollRecipes },
  {
    title: "Backgrounds",
    text: "Texture and atmosphere behind the content.",
    recipes: backgroundRecipes,
  },
];

export default function MotionGallery() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto max-w-6xl px-6 pt-16 pb-10">
        <p className="text-sm font-medium text-primary">drapeui motion</p>
        <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight">Motion recipes</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Each one is a recipe your coding agent can follow, not a package to install. It reads your
          design's motion tokens, so the same recipe feels calm in one design and springy in
          another. Ask for it in your own words.
        </p>
      </header>
      <main className="mx-auto max-w-6xl space-y-16 px-6 pb-24">
        {groups
          .filter((g) => g.recipes.length > 0)
          .map((g) => (
            <section key={g.title}>
              <h2 className="font-heading text-2xl font-semibold">{g.title}</h2>
              <p className="mt-1 text-muted-foreground">{g.text}</p>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {g.recipes.map((r) => (
                  <Demo key={r.slug} recipe={r} />
                ))}
              </div>
            </section>
          ))}
      </main>
    </div>
  );
}
