---
version: alpha
name: Paper
description: An editorial interface set like a printed magazine, with serif type on cream and an oxblood accent.
colors:
  canvas: "#FBF8F1"
  surface: "#FFFDF8"
  surface-soft: "#F1ECE1"
  ink: "#1A1714"
  ink-muted: "#625B52"
  primary: "#8C2F1B"
  on-primary: "#FFFDF8"
  accent: "#A97C14"
  hairline: "#E4DCCD"
  error: "#A3261B"
  canvas-dark: "#16130F"
  on-dark: "#EFE8DA"
  primary-dark: "#E39274"
  on-primary-dark: "#22110B"
  error-dark: "#F0877A"
typography:
  display-lg:
    fontFamily: Fraunces
    fontSize: 48px
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.015em
  headline:
    fontFamily: Fraunces
    fontSize: 28px
    fontWeight: 500
    lineHeight: 1.2
  body-md:
    fontFamily: Source Serif 4
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
  code:
    fontFamily: IBM Plex Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Source Serif 4
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.02em
rounded:
  sm: 2px
  md: 4px
spacing:
  sm: 8px
  md: 20px
  lg: 40px
motion:
  fast:
    duration: 140ms
    timingFunction: ease-out
  base:
    duration: 220ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  slow:
    duration: 360ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 14px
    typography: "{typography.label}"
    shadow: none
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 28px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.sm}"
    height: 36px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 1px 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Editorial and unhurried. Pages read like a well-set magazine: serif type, cream paper, thin rules and one oxblood colour for action.

## Colors

- **Canvas (#FBF8F1):** cream paper.
- **Ink (#1A1714):** warm near-black, for long reading.
- **Primary (#8C2F1B):** oxblood, for buttons and links.
- **Accent (#A97C14):** old gold, for small marks like a "new" badge.

## Typography

Fraunces for headlines, Source Serif 4 for body text at 17px, IBM Plex Mono for code. Headlines are large and tight; body text is relaxed.

## Layout

Generous margins and a narrow reading column. Thin hairline rules separate sections instead of boxes.

## Elevation & Depth

None. Everything is flat paper; thin hairlines do the separating.

## Shapes

Almost square: 2px to 4px corners, like cut paper.

## Motion

Quiet. Fades and short slides of a few pixels, never a bounce.

## Components

Buttons are small and rectangular. Cards are flat, separated by rules rather than shadows.

## Do's and Don'ts

- Do let type carry the page; keep colour for action.
- Don't round corners past 4px.
