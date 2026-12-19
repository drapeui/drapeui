# Hover

A hover effect is how the page answers the pointer: a link's underline, a picture that leans in, actions that appear on a row. It's small, but it's how a site feels under the hand. It also only exists for a mouse or trackpad, which is where hover effects go wrong: things only the pointer can reach, effects that stick after a tap on a phone, cards that grow and push the page around. This guide covers fifteen hover patterns, each built and tested in Chromium, Firefox and WebKit on **2026-12-19**, then looked at by a person. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/hover).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| Mark links in running text | [Underline that draws in](#underline-that-draws-in) | Works |
| … with a calmer, centred line | [Underline from the centre](#underline-from-the-centre) | Works |
| … with more character | [Highlighter stroke](#highlighter-stroke) | Works |
| Make navigation feel playful | [Letters roll up](#letters-roll-up) | Works |
| Make picture cards feel alive | [Picture pushes in](#picture-pushes-in) | Works |
| … in a quiet, monochrome grid | [Black and white to colour](#black-and-white-to-colour) | Works |
| Keep pictures clean until asked | [Caption slides up](#caption-slides-up) | Works |
| Give navigation a moving highlight | [Pill that follows](#pill-that-follows) | Works |
| Make one item in a group stand out | [The others step back](#the-others-step-back) | Works |
| Keep dense rows tidy | [Actions appear on the row](#actions-appear-on-the-row) | Works |
| Show what's behind a list of names | [Picture follows the pointer](#picture-follows-the-pointer) | Conditional |
| Frame a card on a square design | [Border draws around](#border-draws-around) | Conditional |
| — | [Actions on hover only](#actions-on-hover-only) | Doesn't work |
| — | [Hover that moves the page](#hover-that-moves-the-page) | Doesn't work |
| — | [Hover that sticks on phones](#hover-that-sticks-on-phones) | Doesn't work |

## Rules that hold for all of them

1. **Keyboard focus gets the same effect.** Whatever hover shows, `:focus-visible` shows too. Every working pattern matched hover exactly when reached with Tab.
2. **Hover only where hover is real.** Put `:hover` styles inside `@media (hover: hover)`. Phones fake a hover on tap and keep it until the next tap; in the tests, every unguarded hover stuck after a tap and none of the guarded ones did. Tailwind's `hover:` does this for you.
3. **Nothing people need lives behind hover.** Actions, captions and labels that hover reveals must be shown on touch screens (`@media (hover: none)`) and on keyboard focus. The one exception is decoration that adds nothing new, like a [preview picture](#picture-follows-the-pointer).
4. **Never change size.** Move and recolour with `transform`, `opacity`, `background`, `box-shadow` and `filter`. A hover that changes border width, padding or size pushes everything around it.
5. **Quick in, quick out.** About 150–350ms for most effects; a slow picture push (about 600ms) is the exception, because it's meant to drift. Every working pattern finished within that.
6. **Reduced motion keeps the change, drops the movement.** The colour or underline still appears, but without sliding, scaling or rolling.

## What we measured

On each pattern's lab page (`/lab/hover/<pattern>`):

- **Answers:** whether the effect element looks different with the pointer on it, how long it took to settle, and whether it came back when the pointer left. Chromium ran with its CPU slowed 4×.
- **Keyboard:** whether Tab reaches it, and whether focus gives the same effect as hover. WebKit, like Safari on a Mac, skips links on Tab by default, so its keyboard numbers only cover buttons.
- **Revealed content:** whether what hover shows is also there on focus and on a touch screen.
- **Stuck after a tap:** on a 375px touch phone (Chromium and WebKit), whether the effect was still showing after the finger lifted.
- Layout shift, reduced motion, sideways overflow on a phone, and settle time with calm, lively and springy tokens.

## The components

### Link underline

[`LinkUnderline`](../skills/drapeui-motion/recipes/hover/link-underline.md) draws a link's underline in from the left, from the centre, or as a highlighter stroke.

### Text roll

[`TextRoll`](../skills/drapeui-motion/recipes/hover/text-roll.md) rolls a short label's letters up, one after another.

### Hover zoom

[`HoverZoom`](../skills/drapeui-motion/recipes/hover/hover-zoom.md) pushes a picture in inside its frame, optionally from black and white to colour.

### Hover caption

[`HoverCaption`](../skills/drapeui-motion/recipes/hover/hover-caption.md) slides a caption up over a picture, and always shows it on touch screens.

### Nav pill

[`NavPill`](../skills/drapeui-motion/recipes/hover/nav-pill.md) glides a pill to the link under the pointer.

### Dim others

[`DimOthers`](../skills/drapeui-motion/recipes/hover/dim-others.md) fades back every item but the one under the pointer.

### Row actions

[`RowActions`](../skills/drapeui-motion/recipes/hover/row-actions.md) fades a row's actions in on hover and focus, and always shows them on touch screens.

### Hover preview

[`HoverPreview`](../skills/drapeui-motion/recipes/hover/hover-preview.md) shows a picture beside the pointer for each link in a list.

### Border draw

[`BorderDraw`](../skills/drapeui-motion/recipes/hover/border-draw.md) draws a box's border around its edge.

All but `NavPill` and `HoverPreview` are pure CSS.

## Underline that draws in

**Works.** The underline sweeps in from the left and leaves to the right as the pointer moves away, so it reads as passing through. It's a background gradient that grows from 0 to 100% width, so it follows the text across line breaks and never moves a letter.

- Settled in 186ms in Chromium, 214ms in Firefox, 180ms in WebKit; calm 209ms, lively 188ms, springy 242ms.
- Focus gave the identical line. On a phone the line is always shown, so links still look like links, and nothing stuck after a tap.

Use [`LinkUnderline`](../skills/drapeui-motion/recipes/hover/link-underline.md) with `variant="left"`.

## Underline from the centre

**Works.** The same line, growing out from the middle. Calmer and more symmetrical, so it suits centred navigation and footers. Settled in 190ms (Chromium), 210ms (Firefox), 183ms (WebKit).

Use [`LinkUnderline`](../skills/drapeui-motion/recipes/hover/link-underline.md) with `variant="center"`.

## Highlighter stroke

**Works.** A soft band of the primary colour sweeps in behind the lower half of the words, like a highlighter pen. More personality than a line; keep it light so the text stays readable on it. Settled in 179ms (Chromium), 183ms (Firefox), 177ms (WebKit).

Use [`LinkUnderline`](../skills/drapeui-motion/recipes/hover/link-underline.md) with `variant="marker"`.

## Letters roll up

**Works.** Each letter rolls up out of view, a moment after the one before, as a fresh copy rolls in from below. Playful and very legible as "this is a link", without changing the label's width.

- Settled in about 300ms in all three browsers; springy took 465ms, which still felt quick.
- The label is read out once: the letters are hidden from screen readers and the full text sits beside them.
- Keep it to one or two words. On a long label the ripple takes too long and reads as a glitch.

Use [`TextRoll`](../skills/drapeui-motion/recipes/hover/text-roll.md) inside the link.

## Picture pushes in

**Works.** The picture slowly scales to 1.06 inside its frame while the card itself stays put. Slow on purpose: at about 600ms it drifts rather than jumps.

- Settled in 561ms (Chromium), 567ms (Firefox), 582ms (WebKit); calm 620ms, lively 551ms, springy 835ms.
- The frame clips, so there was no layout shift and no overflow on a phone.

Use [`HoverZoom`](../skills/drapeui-motion/recipes/hover/hover-zoom.md).

## Black and white to colour

**Works.** The pictures wait in black and white and the one under the pointer colours in as it pushes in. It calms a busy grid of pictures and makes the hovered one the only colour on the screen.

- On touch screens the pictures are in colour from the start: with no hover, a grid would otherwise stay grey forever.
- With reduced motion the colour still changes, as a plain fade (about 200ms), without the push.

Use [`HoverZoom`](../skills/drapeui-motion/recipes/hover/hover-zoom.md) with `mono`.

## Caption slides up

**Works.** A caption slides up over the picture's lower edge on hover. The picture stays clean until someone is interested.

- Settled in about 310ms in all three browsers.
- The first version only showed the caption for focus *inside* the picture, so tabbing to a card whose link wrapped the picture didn't show it. The test caught it; the fixed version also shows it when the link around it has focus.
- On touch screens the caption is always shown, so its words are never out of reach.

Use [`HoverCaption`](../skills/drapeui-motion/recipes/hover/hover-caption.md).

## Pill that follows

**Works.** A soft pill glides to the link under the pointer and fades when the pointer leaves the row. With springy tokens it overshoots slightly, which suits the character.

- Glided in about 150ms in all three browsers; calm 190ms, lively 157ms, springy 191ms.
- Coming in from outside the row, the pill appears in place. Sliding across from wherever it last was looked like a mistake.
- Tab moves it too. It needs a small script; without it the links are plain links.

Use [`NavPill`](../skills/drapeui-motion/recipes/hover/nav-pill.md).

## The others step back

**Works.** Resting on one card fades the others to about half strength, so the one under the pointer stands out without anything moving. It suits groups of equal items: features, logos, projects. Settled in about 190ms; pure CSS with `:has()`.

Use [`DimOthers`](../skills/drapeui-motion/recipes/hover/dim-others.md).

## Actions appear on the row

**Works.** Each row's secondary actions (share, delete) fade in when the pointer is on the row, keeping a long list quiet.

- Fades in about 150ms. The buttons keep their space when hidden, so nothing shifts.
- Tabbing to a row's link brings its buttons up, and the next Tab lands on them.
- On a phone they're always shown.

This is the fixed version of the most common hover mistake; see [Actions on hover only](#actions-on-hover-only).

Use [`RowActions`](../skills/drapeui-motion/recipes/hover/row-actions.md).

## Picture follows the pointer

**Conditional.** Resting on a project name shows its picture beside the pointer, trailing it gently. Striking on a portfolio index of big names.

- It appears in about 150ms and follows smoothly.
- By design it only shows for a mouse. On touch screens and for the keyboard it never appears, so it must be decoration: each name has to say where it goes on its own.
- Use it on one index page, not across a site.

Use [`HoverPreview`](../skills/drapeui-motion/recipes/hover/hover-preview.md).

## Border draws around

**Conditional.** The top and bottom edges sweep across, then the sides drop in, drawing a frame around the card in about 300ms.

- The lines are straight, so it only looks right on square or barely rounded corners.
- The first version also drew it for `:focus-within`. On a phone a tap focuses the link inside, and the border stayed drawn after the finger lifted. The fixed version uses `:focus-visible`, which only the keyboard triggers.

Use [`BorderDraw`](../skills/drapeui-motion/recipes/hover/border-draw.md) on square designs.

## Actions on hover only

**Doesn't work.** The common shortcut: secondary actions hidden with `opacity: 0` and shown with `:hover`, and nothing else.

- With Tab, the buttons received focus while still invisible: a keyboard user presses Delete without seeing it.
- On a phone they were never shown before a tap, so nobody knows they exist.

Use [`RowActions`](../skills/drapeui-motion/recipes/hover/row-actions.md), which shows them on focus and on touch screens too.

## Hover that moves the page

**Doesn't work.** The card gets a thicker border and more padding on hover, so it swells and everything under it jumps down; moving the pointer along the list makes the page twitch.

- Chromium recorded a layout shift (0.0037) on every hover; every other pattern here scored 0.
- Get the same emphasis with an inset `box-shadow` ring and a 2px lift with `transform`. The lab page shows both side by side.

## Hover that sticks on phones

**Doesn't work.** A plain `:hover` colour, with no check for a device that can hover.

- On a phone, the tapped button stayed coloured after the finger lifted, in both Chromium and WebKit, and only cleared on the next tap somewhere else. It looks pressed or selected when it isn't.
- Inside `@media (hover: hover)`, nothing stuck. The lab page shows both; open it on a phone to see the difference, since on a computer they look the same.

## What the tests didn't cover

- **Real phones.** Touch was emulated in Chromium and WebKit; Firefox was only tested with a mouse.
- **Hybrid devices.** A laptop with a touch screen reports `hover: hover`, so a tap there can still leave a hover showing.
- **Pens and styluses**, which can hover on some tablets.
- **Screen readers** were not run; the patterns rely on the content always being in the page.
