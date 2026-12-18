---
version: alpha
name: Meadow
description: A warm, outdoorsy interface on oat-coloured paper, with sage green actions and a touch of honey.
colors:
  canvas: "#F7F5EE"
  surface: "#FFFFFF"
  surface-soft: "#EEEBDF"
  ink: "#1F2A22"
  ink-muted: "#5D685F"
  primary: "#3F6B4E"
  on-primary: "#FFFFFF"
  accent: "#C27A2C"
  hairline: "#E0DCCD"
  error: "#B23A2E"
  canvas-dark: "#141A16"
  on-dark: "#ECEFE6"
  primary-dark: "#8CC79E"
  on-primary-dark: "#10241A"
  error-dark: "#F08A7E"
typography:
  display-lg:
    fontFamily: Outfit
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.01em
  body-md:
    fontFamily: Figtree
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Figtree
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 6px
  md: 10px
  lg: 16px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 120ms
    timingFunction: ease-out
  base:
    duration: 200ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.3, 1)
  slow:
    duration: 340ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 18px
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: 0 1px 2px rgba(31, 42, 34, 0.05), 0 8px 24px rgba(31, 42, 34, 0.06)
    borderWidth: 0
  input:
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 14px
  badge:
    rounded: 999px
    padding: 2px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Warm and grounded, like a field notebook. Oat paper, sage green for anything you can press, and honey for the one thing that should catch the eye.

## Colors

- **Canvas (#F7F5EE):** oat paper behind everything. Cards sit on white.
- **Primary (#3F6B4E):** sage green for buttons, links and selection.
- **Accent (#C27A2C):** honey, for badges and highlights. Use it once per screen.
- **Ink (#1F2A22):** deep green-black text; muted text is a grey moss.

## Typography

Outfit for headings, round and open. Figtree for everything else, at 16px with a generous line height.

## Layout

Roomy. Sections breathe with 28px gaps; forms stay narrow.

## Elevation & Depth

Soft and low. Cards float on a gentle, warm shadow with no outline; buttons sit flat.

## Shapes

Soft corners: 10px on controls, 16px on cards. No sharp edges anywhere.

## Motion

Gentle and natural. Things ease in over about 200ms and settle softly into place.

## Components

Primary buttons are sage with white text. Cards are white with a hairline border and no shadow.

## Do's and Don'ts

- Do keep honey rare; it loses its pull when it's everywhere.
- Don't use pure black or pure white text on the canvas.
