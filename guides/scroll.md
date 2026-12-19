# Scroll

Scroll is the one input every visitor gives a page. Used well, motion tied to it shows people where they are and what matters. Used badly, it hides content, fights the reader's thumb, and costs frames on cheap phones. This guide covers twenty scroll patterns that show up across the web, each built and tested in Chromium, Firefox and WebKit on **2026-12-19**, then looked at by a person and tuned where the numbers passed but the feel didn't. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/scroll).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| Bring sections in as the reader arrives | [Reveal on scroll](#reveal-on-scroll) | Works |
| Bring a list or grid in, one item after another | [Stagger list](#stagger-list) | Works |
| Add depth to a decorative scene | [Parallax](#parallax) | Conditional |
| Show how far through a long page the reader is | [Scroll progress](#scroll-progress) | Works |
| Walk through 3–5 steps beside one visual | [Sticky story](#sticky-story) | Conditional |
| Show a row of work or screens on desktop | [Horizontal scroll](#horizontal-scroll) | Conditional |
| Make one big image arrive with presence | [Mask reveal](#mask-reveal) | Works |
| Make one product frame arrive with presence | [Scroll scale](#scroll-scale) | Works |
| Make one statement read itself out | [Highlight text](#highlight-text) | Conditional |
| Bring pictures and shapes in from the edges | [In from the sides](#side-in) | Works |
| Give a playful brand a moment of character | [Mascot peek](#mascot-peek) | Works |
| Walk through 3–5 big cards | [Stack cards](#stack-cards) | Conditional |
| Join milestones with a line | [Draw path](#draw-path) | Works |
| Make a statement section feel alive | [Scroll rows](#scroll-rows) | Works |
| Keep a sticky header readable over content | [Shrinking header](#shrinking-header) | Works |
| Give readers the whole screen, header on demand | [Smart header](#smart-header) | Works |
| Get readers home from a long page | [Back to top](#back-to-top) | Works |
| Give chapters of a long story their own mood | [Section colour](#section-colour) | Conditional |
| Let a figure grow as the reader scrolls | [Scroll counter](#scroll-counter) | Conditional |
| Make every screen one idea | [Snap sections](#snap-sections) | Conditional |

## Rules that hold for all of them

1. **One scroll effect leads per screen.** A reveal plus a parallax plus a counter on the same screen reads as noise. Pick the one that carries the idea.
2. **Content is readable without the effect.** Every pattern here shows its content with reduced motion, without browser support, and (except the two that need layout measurement) without JavaScript.
3. **Never hide content that's already on screen.** Hiding the hero and fading it back in is a flash, not an entrance.
4. **Scroll-linked or time-based, not both.** Scroll-linked patterns follow the reader's thumb and ignore the motion tokens. Time-based ones (reveals, header, colour) play once at token speed. Mixing them on one element makes it feel late.
5. **Only `transform`, `opacity`, `clip-path`, `filter` and colour.** Every pattern kept layout shift at 0 in every browser.
6. **Information survives reduced motion.** Progress bars and colour changes still change; decoration stops.
7. **Clip with `overflow: clip`, never `overflow: hidden`.** A hidden-overflow parent becomes a scroll container, and every scroll-driven animation inside it freezes. It broke parallax, and it would have broken side-in and mascot peek.

## Browser support

CSS scroll-driven animations (`animation-timeline: view()` and `scroll()`) work in Chromium 115+, Safari 26+ and Firefox, which is reported to turn them on by default in Firefox 159. All three Playwright browsers ran them in our tests. Every pure-CSS pattern here still sits in its finished state where they aren't supported, so older browsers get a still page, not a broken one.

---

## Reveal on scroll

**Works.** Content fades and rises into place the first time it scrolls into view. [Recipe](../skills/drapeui-motion/recipes/scroll/reveal-on-scroll.md)

- **Test:** moved in all three browsers, CLS 0, no slow frames, readable on a phone and with reduced motion. Settles in about 340ms in calm and lively, 490ms in springy.
- **What the test caught:** the first version hid content with CSS before any script ran, so **with JavaScript off or failed, every revealed section stayed invisible**. The fix: content is hidden only once the script has started, and anything already on screen is never hidden. If you copy any reveal from elsewhere, check this first.
- **CSS-only alternative:** a `view()` timeline version needs no JavaScript and works in server components. It also played in all three browsers. The difference is that it's scroll-linked: it runs backwards when the reader scrolls up, and its speed depends on how fast they scroll. Use the script version when the entrance should feel like a moment, and the CSS one when it should feel like part of the scroll.

## Stagger list

**Works.** List or grid items enter one after another when the list scrolls into view. [Recipe](../skills/drapeui-motion/recipes/scroll/stagger-list.md)

- **Test:** same results as the reveal, with the same no-JavaScript fix. The last of six items settles after about 490ms in calm, 550ms in lively and 710ms in springy.
- **Use it for:** three to eight items. Past that the last ones arrive after the reader has moved on; in springy keep it to six.

## Parallax

**Conditional:** clip the scene with `overflow: clip`, never `overflow: hidden`. [Recipe](../skills/drapeui-motion/recipes/scroll/parallax.md)

- **Test:** with `overflow: clip` the layers moved in all three browsers, with CLS 0 and no slow frames. We built the same scene with `overflow: hidden` on purpose, and **in all three browsers the layers never moved**. A hidden-overflow parent becomes a scroll container, the view timeline attaches to it, and it never scrolls. This is the most common reason parallax "doesn't work".
- **What a person caught:** the first lab scene used two layers 120px apart, and it passed the automated check but looked like nothing was happening. Depth needs layers that move **clearly** differently: the final scene runs from +220px (far) to -120px (near).
- **Use it for:** decorative layers only, two to four at clearly different distances, one scene per screen.

## Scroll progress

**Works.** A thin bar that fills as the reader moves through the page. [Recipe](../skills/drapeui-motion/recipes/scroll/scroll-progress.md)

- **Test:** moved in all three browsers, and still moves with reduced motion, because it tells the reader where they are. That's correct: it's information, not decoration.
- **What a person caught:** a bare 3px bar along the top edge read as a stray border that twitched while scrolling, not as progress. A faint track behind a 4px bar fixed it.
- **Use it for:** long articles and docs. It means little on a landing page that fits in a few screens.

## Sticky story

**Conditional:** desktop only, three to five steps. [Recipe](../skills/drapeui-motion/recipes/scroll/sticky-story.md)

- **Test:** the visual changed with each step in all three browsers, with CLS 0. Below 768px and with reduced motion nothing is pinned: each step shows its own picture inline, which read better on a phone than any pinned version would.
- **Why conditional:** on a phone a pinned visual takes half the screen and leaves a sliver for the text, so it switches off there by design.

## Horizontal scroll

**Conditional:** desktop only, four to six panels, never for text people must read closely. [Recipe](../skills/drapeui-motion/recipes/scroll/horizontal-scroll.md)

- **Test:** moved smoothly in all three browsers with no slow frames, even with the CPU slowed 4×. It needs JavaScript to measure the row; without it the panels sit in an ordinary row.
- **Why conditional:** it turns the reader's downward scroll into sideways motion, which is fine for a gallery and tiring for anything longer. On phones and with reduced motion it becomes a normal swipeable row with snap points, which is what people expect there.

## Mask reveal

**Works.** A big image opens out of a smaller rounded window as it scrolls into view. [Recipe](../skills/drapeui-motion/recipes/scroll/mask-reveal.md)

- **Test:** moved in all three browsers, fully open by the time it's centred, CLS 0. Only `clip-path` changes, so nothing around it moves.
- **Use it for:** one large image or panel per page. It needs size to read.

## Scroll scale

**Works.** A product frame tilts up and grows to full size as it scrolls in. [Recipe](../skills/drapeui-motion/recipes/scroll/scroll-scale.md)

- **Test:** moved in all three browsers, flat and full size by the time it's centred, no slow frames.
- **Use it for:** one product frame below the hero. Pairs badly with a mask reveal on the same page; pick one.

## Highlight text

**Conditional:** pinned, and only for one large statement of 15–40 words. [Recipe](../skills/drapeui-motion/recipes/scroll/highlight-text.md)

- **Test:** worked in all three browsers, in both styles: words that brighten (`fade`) and words that rise out of a blur (`blur`).
- **What the tests caught, twice.** First the automated check: the words were still at 22% opacity when the statement was centred, so the ranges were moved earlier. Then a person looking at it: now the words finished while the statement was still low on the screen, so by the time anyone read it the effect was over, and a fast scroll skipped it entirely. The fix was to **pin** the statement in the middle of the screen and share the pinned scroll out between the words. It can't be skipped, and it ends exactly when the last word lights.
- **Why conditional:** faint words fail contrast while they wait, and pinning holds the reader for a couple of screens. Worth it for one statement; not for anything else.

## Side in

**Works.** Pictures and shapes slide in from the left and right edges and straighten as they land. [Recipe](../skills/drapeui-motion/recipes/scroll/side-in.md)

- **Test:** moved in all three browsers, CLS 0, no slow frames.
- **What the test caught:** pieces starting off screen gave the page a sideways scrollbar. A parent with `overflow-x: clip` fixes it; `overflow: hidden` would freeze the animation (rule 7).
- **Use it for:** alternating feature rows and decorative shapes. Text reads best coming in straight, from a shorter distance.

## Mascot peek

**Works.** A mascot peeks in from a section's edge as it arrives and ducks back out as it leaves. [Recipe](../skills/drapeui-motion/recipes/scroll/mascot-peek.md)

- **Test:** moved in all three browsers, CLS 0, no slow frames, and sat still at its peeking spot with reduced motion.
- **Use it for:** playful brands, once or twice a page: an empty state, a signup section, the footer. Its surprise wears off if it's everywhere.

## Shrinking header

**Works.** A sticky header tightens and gains a blurred background after a little scroll. [Recipe](../skills/drapeui-motion/recipes/scroll/shrinking-header.md)

- **Test:** switched state in all three browsers, CLS 0. Only one attribute flips, so there's no work on each scroll frame.
- **Check:** the blur colour in dark mode.

## Smart header

**Works.** The header slides away while the reader scrolls down and comes back as soon as they scroll up. [Recipe](../skills/drapeui-motion/recipes/scroll/smart-header.md)

- **Test:** hid and returned in all three browsers, CLS 0. It ignores jitters under a few pixels, always shows at the top of the page, and stays while anything inside it has focus.
- **Use it for:** long pages and phones. Pick this or the shrinking header, not both.

## Section colour

**Conditional:** theme colour pairs only, one to four changes per page. [Recipe](../skills/drapeui-motion/recipes/scroll/section-color.md)

- **Test:** changed in all three browsers, settling in about 360ms in calm and lively and 490ms in springy. With reduced motion the colours still change, without the blend.
- **Why conditional:** it changes the whole page, so it's a strong signal. Only use pairs from the theme (background with foreground, primary with primary-foreground), so every section passes contrast in light and dark.

## Scroll counter

**Conditional:** use rarely. [Recipe](../skills/drapeui-motion/recipes/scroll/scroll-counter.md)

- **Test:** counted in all three browsers with pure CSS (a typed `@property` and `counter()`), and the real value is in the HTML for search engines and screen readers.
- **Why conditional:** a number that changes as you scroll is a number you can't read until you stop. For most stat rows the plain figure, or a one-time [count-up](../skills/drapeui-motion/recipes/text/count-up.md), is better. Keep it for a story about growth where watching the climb is the point. Never for prices or balances.

## Stack cards

**Conditional:** three to five cards, and check it in Safari. [Recipe](../skills/drapeui-motion/recipes/scroll/stack-cards.md)

- **Test:** stacked and shrank in all three browsers, CLS 0. **WebKit dropped 18% of frames** while the cards shrank, where Chromium and Firefox dropped none.
- **Why conditional:** the effect is worth it for a short run of big cards; with long lists the pile gets tall and the Safari cost grows.

## Draw path

**Works.** A line between milestones draws itself, its tip level with the middle of the screen. [Recipe](../skills/drapeui-motion/recipes/scroll/draw-path.md)

- **Test:** drew in all three browsers, CLS 0, no slow frames.
- **What the test caught:** the textbook way (`pathLength="1"` and a dash of 1) drew the line as **broken pieces** once the SVG was stretched with an even stroke (`non-scaling-stroke`): dashes are measured on screen, not along the path. The fix measures the line's real on-screen length once, and again on resize.

## Scroll rows

**Works.** Rows of big words slide sideways in opposite directions while the reader scrolls. [Recipe](../skills/drapeui-motion/recipes/scroll/scroll-rows.md)

- **Test:** moved in all three browsers, CLS 0, no slow frames, no sideways overflow.
- **Use it for:** one loud statement section. The rows run off the edges, so never for text people must read in full.

## Back to top

**Works.** A round button appears after a screen of scrolling, its ring filling as the reader goes. [Recipe](../skills/drapeui-motion/recipes/scroll/back-to-top.md)

- **Test:** appeared and filled in all three browsers. While hidden it's `visibility: hidden`, so it can't be tabbed to or clicked by accident.

## Snap sections

**Conditional:** `proximity` by default, `mandatory` only when every section fits on one screen. [Recipe](../skills/drapeui-motion/recipes/scroll/snap-sections.md)

- **Test:** browsers disagree on what "close enough" means for `proximity`. After the same 250px wheel scroll in a screen-high section, **Chromium snapped back to the start, Firefox stayed where it was, and WebKit jumped forward to the next section**. A 600px scroll landed on the next section in all three.
- **Why conditional:** you can't rely on exactly where proximity lands, and `mandatory` traps readers in sections taller than the screen. Use it for decks, tours and portfolios where each screen is one idea.

---

## What the tests didn't cover

- Frame timing and long tasks were measured in Chromium only. Firefox and WebKit were checked for movement, layout shift, phone layout and reduced motion.
- The browsers were Playwright's builds, headless, on a desktop machine. Real phones, trackpads with momentum and touch scrolling can feel different.
- Automated checks can't judge feel. A person looked at every pattern on 2026-12-19; the parallax scene, the progress bar and the highlight text were changed because of what they saw. The lab pages have a calm / lively / springy switch for that.

## Sources

- [Scroll-driven animations are Baseline at last](https://dev.to/richicodes/scroll-driven-animations-are-baseline-at-last-3c8g)
- [Firefox 159 enables CSS scroll-driven animations](https://techbytes.app/posts/firefox-159-enables-css-scroll-driven-animations-completing-baseline-support/)
- [CSS scroll-driven animations guide 2026](https://cssawwwards.com/blog/css-scroll-driven-animations-guide-2026)
