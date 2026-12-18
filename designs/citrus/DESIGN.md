---
version: alpha
name: Citrus
description: A bold, energetic interface in black and electric lime, with a tangerine kick.
colors:
  canvas: "#FFFDF4"
  surface: "#FFFFFF"
  surface-soft: "#F1F6D8"
  ink: "#141414"
  ink-muted: "#5A5A52"
  primary: "#161616"
  on-primary: "#D9FF3F"
  accent: "#E8590C"
  hairline: "#E6E4D6"
  error: "#D6336C"
  canvas-dark: "#111111"
  on-dark: "#F4F4EC"
  primary-dark: "#D9FF3F"
  on-primary-dark: "#161616"
  error-dark: "#FF7AA8"
typography:
  display-lg:
    fontFamily: Space Grotesk
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.0
    letterSpacing: -0.03em
  body-md:
    fontFamily: Space Grotesk
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: Space Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 8px
  md: 14px
  lg: 20px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 100ms
    timingFunction: ease-out
  base:
    duration: 220ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  slow:
    duration: 400ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 44px
    padding: 0 22px
    typography: "{typography.display-lg}"
    shadow: 3px 3px 0 var(--foreground)
    borderWidth: 2px
    borderColor: var(--foreground)
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: 999px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: 5px 5px 0 var(--foreground)
    borderWidth: 2px
    borderColor: var(--foreground)
  input:
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 16px
    borderWidth: 2px
    borderColor: var(--foreground)
  badge:
    rounded: 999px
    padding: 2px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Energetic and loud in the best way. Black buttons with electric lime text, big grotesk type and springy motion. For launches, events and products with attitude.

## Colors

- **Canvas (#FFFDF4):** a warm white.
- **Primary (#161616):** black buttons, with lime (#D9FF3F) text.
- **Accent (#E8590C):** tangerine, for badges and the occasional shout.
- **Ink (#141414):** black text.

## Typography

Space Grotesk for everything, big and tight in headlines. Space Mono for numbers and code.

## Layout

Big type, big blocks, bold contrast. Let one headline own the screen.

## Elevation & Depth

Hard and graphic. Thick outlines and solid offset shadows, like a sticker on a poster.

## Shapes

Chunky 14px corners on controls and 20px on cards.

## Motion

Vibrant and springy. Presses squash, new blocks pop in with a little overshoot.

## Components

Black buttons with lime text. Cards are white with a hairline border; highlighted cards use the lime-tinted surface.

## Do's and Don'ts

- Do keep lime on black; lime on white isn't readable.
- Don't use tangerine and lime side by side in small text.
