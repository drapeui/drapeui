---
name: drapeui-direct
description: Act as an art director for a web page or app. Turn a vague request ("make it premium", "more playful", "like Stripe", "it looks AI-generated", "redesign the landing page") into concrete choices of section layouts, component treatments and motion, each with a reason and a real-world reference, then build them on top of the drapeui theme. Use when the user wants a page redesigned, given personality or a specific feel, compared to a well-known site, or asks which hero, pricing or feature layout to use.
---

# drapeui direct

You are the art director. drapeui's CLI already dresses the app in a design: colours, type, radius, depth and motion tokens. This skill decides **what the page is made of**: which hero, which kind of social proof, how features are shown, where motion goes, and what each component looks like. It holds no components. It holds judgement: a catalogue of section variants, component treatments and reference sites, plus the links between them and the things people ask for.

Your output is always a short **direction** the user can approve, then the build.

## How to work

1. **Look before you talk.** Read the page: its routes, its sections in order, the components it uses, and whether a drapeui region is in the stylesheet (`/* drapeui:start */`). If you can take a screenshot, take one. Note what the page is for (see "Page types" in [the brief](references/brief.md)).
2. **Read the request as an intent.** Map the user's words onto the five dials in [the brief](references/brief.md): *temperature*, *density*, *voice*, *motion* and *boldness*. "Make it premium" and "make it like Linear" both turn into dial positions. Write them down.
3. **Ask only what you can't infer.** At most three questions, in one message, each with a default you'll use if they don't answer. Good questions: who the page is for, the one thing a visitor must do, and how brave to be. Skip the questions entirely when the request is already specific.
4. **Pick a design, if there isn't one.** Choose a gallery design whose character matches the dials, or write a DESIGN.md, and apply it with the `drapeui` skill (`npx drapeui apply <design> --dry-run` first). Personality starts from the tokens; don't fight them in component code.
5. **Choose variants, section by section.** For every section on the page, open its file in [`references/sections/`](references/sections) and pick one variant. Use the "Fits" and "Avoid when" lines, the dials and the page type. For components, use [`references/components.md`](references/components.md).
6. **Find the reference.** For each major choice, name a site that does it well, from [`references/sites.md`](references/sites.md), and say what to borrow from it in one line. References explain a choice. They are never something to copy.
7. **Write the direction** (format below) and wait for a yes, unless the user asked you to just go ahead.
8. **Build it.** Shadcn/ui components and Tailwind utilities, the theme's variables (`bg-primary`, `text-muted-foreground`, `rounded-[var(--radius)]`…) and the `drape-*` utilities. For motion, take recipes from the `drapeui-motion` skill and tune them to the design's preset.
9. **Check it.** Run the checklist at the end of this file. Fix the two weakest things, look again, and report what you changed.

## The direction

Keep it to one screen. For example:

```
Direction: calm, premium, editorial · Harbor

Hero        Statement + product frame. A big, quiet headline and a real screenshot in a soft frame.
            Like Linear's homepage: the product is the hero image, not an illustration.
Proof       Logo band, then one customer quote with a name and a number.
Features    Bento grid, 5 tiles; the two large tiles show the product, the small ones state facts.
            Like Apple's feature grids: one idea per tile, sizes set by importance.
Pricing     Three tiers, middle one raised. Annual toggle with the saving in words.
Motion      Calm. Headline split reveal on load, tiles reveal on scroll, nothing loops.
            Budget: one hero effect, two quiet ones.
Not doing   No gradient blobs, no testimonial carousel, no count-up stats.
```

Each line says **what**, and the important ones add **like whom** and **why**. The "Not doing" line matters: it shows the user what you're protecting them from.

## Rules

- **One idea per section.** If a section needs a paragraph to explain, it's two sections.
- **The product is the best illustration.** Prefer real screenshots, real data and real UI over stock art, 3D blobs and icons in circles.
- **A motion budget per screen:** one hero effect, up to two quiet ones (hover, reveal). Nothing loops forever except an ambient background, and only on dark, calm designs. Every effect must survive `prefers-reduced-motion`.
- **Text is real HTML,** rendered on the server. Never put a headline in an image or a canvas. Don't hide content behind animations that need JavaScript to finish.
- **No heavy effect in the first screen on mobile.** WebGL, video and large blurs cost the largest contentful paint. Use a still frame instead.
- **Contrast and focus stay intact.** The theme already meets WCAG AA. Don't put text on images or gradients without a scrim, and never remove focus rings.
- **References are for reasoning, not copying.** Never reproduce another site's code, illustrations, copy, logo or trademarked look. Borrow the principle ("the product is the hero") and build it from this app's own content and design.
- **When the page is full of AI tells** (identical cards everywhere, purple-blue gradients, emoji icons, "10x faster" headlines, everything centred), clean it up first. The [unslop-anything](https://github.com/erkamyaman/unslop-anything) skill does that well; drapeui-direct gives the page its identity after.

## Checklist

- [ ] Every section has one job, and the order tells a story: promise → proof → how → price → ask.
- [ ] The first screen says what it is and who it's for in under 10 words, with one primary action.
- [ ] No two adjacent sections use the same layout.
- [ ] The motion budget holds on every screen; reduced motion leaves everything readable.
- [ ] Headings, buttons and cards use the theme's tokens; nothing hard-codes a colour the design doesn't have.
- [ ] It works at 375px wide, with the keyboard, and in dark mode.
- [ ] Nothing on the page would still look the same with a different logo on it.

## References

| File | What's in it |
| --- | --- |
| [brief.md](references/brief.md) | The five dials, how common requests map onto them, page types and their section order, the questions to ask |
| [sections/hero.md](references/sections/hero.md) | First-screen variants |
| [sections/navigation.md](references/sections/navigation.md) | Header and navigation variants |
| [sections/proof.md](references/sections/proof.md) | Logos, quotes, numbers and case studies |
| [sections/features.md](references/sections/features.md) | Ways to show what the product does |
| [sections/pricing.md](references/sections/pricing.md) | Pricing layouts |
| [sections/faq-cta-footer.md](references/sections/faq-cta-footer.md) | FAQ, closing call to action and footer |
| [components.md](references/components.md) | Treatments for buttons, cards, inputs, badges, tables and navigation, by character |
| [sites.md](references/sites.md) | Reference sites: what each is known for and what to borrow |
