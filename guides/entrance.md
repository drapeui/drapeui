# Entrance

An entrance is what plays as a page first opens: the hero settling, a headline rising, a picture arriving. It's the first thing anyone sees, so it sets the tone. It's also squeezed into the moment when the page is still loading, which is where entrances usually go wrong: content that waits for JavaScript, a sequence that makes people wait to read, a headline the browser can't count as painted. This guide covers fifteen entrance patterns, each built and tested in Chromium, Firefox and WebKit on **2026-12-19**, then looked at by a person. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/entrance).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| Settle a whole hero, piece by piece | [Hero sequence](#hero-sequence) | Works |
| Open as quietly as possible | [Plain fade](#plain-fade) | Works |
| Bring the headline into focus | [Out of a blur](#out-of-a-blur) | Works |
| Keep the text still and let the picture arrive | [Picture scales in](#picture-scales-in) | Works |
| Give a big headline presence | [Lines from behind an edge](#lines-from-behind-an-edge) | Works, best for speed |
| Let the headline rise in pieces | [Word by word](#word-by-word) | Works |
| … in smaller pieces | [Letter by letter](#letter-by-letter) | Conditional |
| Reveal a picture or video | [Curtain wipe](#curtain-wipe) | Works |
| Bring the navigation in | [Navigation drops in](#navigation-drops-in) | Works |
| Draw a logo mark | [Logo draws itself](#logo-draws-itself) | Conditional |
| Draw the eye to a badge | [Badge pops in](#badge-pops-in) | Works |
| Bring in cards above the fold | [Cards cascade in](#cards-cascade-in) | Works |
| Write it as a transition | [`@starting-style`](#starting-style) | Conditional |
| — | [A slow sequence](#a-slow-sequence) | Doesn't work |
| — | [Hidden until JavaScript](#hidden-until-javascript) | Doesn't work |

## Rules that hold for all of them

1. **Never wait for JavaScript.** Start the entrance with CSS, from the first paint. Content that's rendered hidden and revealed by a script is blank for as long as the script takes, and forever if it fails. Every working pattern here is pure CSS and was readable without JavaScript.
2. **Readable in about a second.** The last thing in the sequence should be readable within roughly 1.2s on a slow phone. The tested hero settled in 1.0s calm, 1.0s lively and 1.4s springy; a sequence with long steps took 2.6–3.2s and felt like waiting.
3. **Prefer movement to fading for the headline.** An element that starts at `opacity: 0` isn't counted as painted until it shows, which pushes back the page's largest paint (LCP). A headline that only moves (`transform`, `clip-path`) counts at once.
4. **Only the first screen.** Below the fold, things enter as they scroll in; see the [scroll guide](scroll.md).
5. **One sequence per page.** A hero sequence plus cascading cards plus a drawing logo is three entrances competing. Pick the one that carries the page.
6. **Reduced motion means it's simply there.** Every working pattern was readable within 30–100ms with reduced motion.

## What we measured

On each pattern's lab page (`/lab/entrance/<pattern>`), from the very start of the page load:

- **Readable:** when the last piece of the sequence was fully opaque, still, unclipped and sharp. Chromium ran with its CPU slowed 4×.
- **LCP:** when the browser counted the page's largest paint (Chromium; Firefox and WebKit report it differently, so only Chromium's numbers are compared).
- **Flash:** whether anything was shown, then hidden again by a script, then shown. None of the patterns flashed.
- **Late JavaScript:** the page's scripts delayed by 2.5s, as on a slow phone on a slow network.
- **No JavaScript:** the page's scripts blocked.
- **Motion character:** when it settled with calm, lively and springy tokens.
- Layout shift (0 for every pattern), reduced motion and a 375px phone (no sideways overflow for any pattern).

## The three components

The working patterns are built from three recipes:

### Enter

[`Enter`](../skills/drapeui-motion/recipes/entrance/enter.md) wraps any piece of the first screen and plays `fade`, `rise`, `blur`, `scale`, `drop`, `curtain` or `pop`. `order` makes a sequence. Pure CSS keyframes, timed by the motion tokens.

### Enter lines

[`EnterLines`](../skills/drapeui-motion/recipes/entrance/enter-lines.md) masks each line of a headline and slides it up from behind its edge.

### Draw on load

[`DrawOnLoad`](../skills/drapeui-motion/recipes/entrance/draw-on-load.md) draws SVG paths stroke by stroke, then optionally fills them.

Word-by-word and letter-by-letter headlines use the existing [split reveal](../skills/drapeui-motion/recipes/text/split-reveal.md) text recipe.

---

## Hero sequence

**Works.** Label, headline, line, buttons and picture rise in one after another, a beat apart.

- **Test:** readable at 1.0s (calm), 1.0s (lively), 1.4s (springy); 1.1s with the CPU slowed. LCP at 160ms, because the headline is early in the sequence. Same timing with late or no JavaScript.
- **Use it for:** landing pages. Put the headline second, right after a small label, so it paints early.

## Plain fade

**Works.** The whole hero fades in at once.

- **Test:** readable at 0.45–0.66s, the fastest sequence. LCP at 240ms.
- **Use it for:** calm and editorial designs, and as the baseline: if a fancier entrance doesn't feel better than this, use this.

## Out of a blur

**Works.** The headline and line come into focus from a soft blur.

- **Test:** readable at 0.74s (calm and lively), 1.04s (springy). LCP at 220ms.
- **Use it for:** one headline. Blur is expensive to paint at large sizes; don't blur a whole page or a full-screen image.

## Picture scales in

**Works.** The text is there from the start; only the product picture grows into place.

- **Test:** readable at 0.6–0.9s. LCP at 230ms, because the text never moved.
- **Use it for:** product pages where the text must be readable at once and the picture is the reward.

## Lines from behind an edge

**Works, and the best for speed.** Each line of the headline slides up from behind an invisible edge.

- **Test:** settled at 0.82s (calm), 0.85s (lively), 1.16s (springy). **LCP at 130ms, the earliest of every entrance:** the lines only move, they never fade, so the browser counts the headline as painted at once.
- **Use it for:** one big headline of two to four lines. Pass the lines yourself; the browser's own line breaks can't be masked.

## Word by word

**Works.** The headline rises in one word at a time, with a soft blur.

- **Test:** readable at 0.56s (calm and lively), 0.72s (springy) for a six-word headline.
- **Use it for:** short headlines of up to about eight words.

## Letter by letter

**Conditional:** short headlines only.

- **Test:** the same six-word headline took 0.81–0.96s, half as long again as word by word, and the time grows with every letter. A twelve-word headline would be past two seconds.
- **Why conditional:** it looks crafted on a two- or three-word headline, and slow on anything longer. Keep the stagger at about 25ms.

## Curtain wipe

**Works.** The picture is wiped in from the left like a curtain opening, while the text rises.

- **Test:** readable at 0.74s (calm and lively), 1.07s (springy). Only `clip-path` changes, so nothing around it moves.
- **Use it for:** a hero picture, a video poster, a case-study cover.

## Navigation drops in

**Works.** The logo and links drop in from above, one by one.

- **Test:** the last link was readable at 1.0s (calm and lively), 1.46s (springy).
- **Use it for:** landing pages where the nav is part of the show. Not on every page of an app: people use the nav to get somewhere, and a nav that replays on every page is in their way.

## Logo draws itself

**Conditional:** a mark only, never something people need to read.

- **Test:** 1.4s (calm and lively), 2.1s (springy). It worked in all three browsers.
- **What a person caught:** filling the mark once drawn covered the lines inside it. Fill only works for simple shapes; marks with inner lines stay as outlines (`fill={false}`).
- **Why conditional:** it's slow by nature. Fine for a mark beside a headline that's already readable; not for anything people are waiting on.

## Badge pops in

**Works.** After the headline settles, a small badge springs in with a little overshoot.

- **Test:** readable at 0.71s (calm), 0.75s (lively), 1.07s (springy).
- **Use it for:** one badge ("New", "Beta", a launch date). The spring is the point, so it suits lively and springy designs best.

## Cards cascade in

**Works.** Six cards above the fold rise in one after another.

- **Test:** the last card was readable at 1.05s (calm), 1.15s (lively), 1.57s (springy).
- **Use it for:** up to six cards. In springy, it's already at the edge of rule 2; with more cards, bring them in together or use the [stagger list](../skills/drapeui-motion/recipes/scroll/stagger-list.md) as they scroll in.

## `@starting-style`

**Conditional:** works, but costs LCP in Chromium.

- **Test:** the same rise written as a CSS transition from `@starting-style` instead of keyframes **did play on the first page load in all three browsers**, and settled at 0.55–0.59s. But Chromium counted its LCP at 840ms, against 130–250ms for the keyframe entrances.
- **Why conditional:** it's the natural way to animate elements added later (a toast, a menu opening). For the first screen, keyframes are cheaper.

## A slow sequence

**Doesn't work.** The same hero with long steps (450ms apart) and long durations.

- **Test:** the buttons were readable at 2.6s (calm and lively) and 3.2s (springy). Nothing broke: the cost is the reader's time. They came to read, and they wait.

## Hidden until JavaScript

**Doesn't work.** The way entrance libraries are commonly used: the server renders content at its starting state (hidden), and it appears once JavaScript has loaded and hydrated.

- **Test:** with JavaScript arriving 2.5s late, the page was **blank for 3.3s**. With JavaScript blocked, **the content never appeared**. It also ignored reduced motion: content took 0.77–1.03s to appear with reduced motion on, against 30–100ms for the CSS patterns. Its LCP was 900ms in Chromium.
- **What to do instead:** start entrances with CSS ([`Enter`](../skills/drapeui-motion/recipes/entrance/enter.md)). If you use a library, make sure its server output is the finished state, and that it animates from there only once it has loaded.

---

## What the tests didn't cover

- LCP was compared in Chromium only.
- The browsers were Playwright's builds on a desktop machine, with Chromium's CPU slowed 4× to stand in for a phone. Real phones on real networks vary more.
- A person looked at every pattern in calm, lively and springy on 2026-12-19. The lab has a calm / lively / springy switch and a Replay button for that.
