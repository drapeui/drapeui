---
version: alpha
name: Sorbet
description: A playful pastel interface with raspberry buttons, mango highlights and big friendly curves.
colors:
  canvas: "#FFF7F2"
  surface: "#FFFFFF"
  surface-soft: "#FFE8DE"
  ink: "#2B1B2E"
  ink-muted: "#6E5A70"
  primary: "#D6336C"
  on-primary: "#FFFFFF"
  accent: "#F59F00"
  hairline: "#F2D8CC"
  error: "#C92A2A"
  canvas-dark: "#1E1420"
  on-dark: "#FBEFF4"
  primary-dark: "#F27BA3"
  on-primary-dark: "#1E1420"
  error-dark: "#FF8787"
typography:
  display-lg:
    fontFamily: Quicksand
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.1
  body-md:
    fontFamily: Nunito
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Nunito
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.3
rounded:
  sm: 10px
  md: 16px
  lg: 24px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 120ms
    timingFunction: ease-out
  base:
    duration: 240ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  slow:
    duration: 420ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 44px
    padding: 0 22px
    typography: "{typography.label}"
    shadow: 0 6px 16px rgba(214, 51, 108, 0.28)
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: 999px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: 0 2px 4px rgba(43, 27, 46, 0.04), 0 12px 32px rgba(214, 51, 108, 0.1)
    borderWidth: 0
  input:
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 18px
  badge:
    rounded: 999px
    padding: 2px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Playful and friendly, for consumer apps and anything that should feel like a treat. Pastel surfaces, a raspberry action colour and bouncy motion.

## Colors

- **Canvas (#FFF7F2):** a peachy cream.
- **Primary (#D6336C):** raspberry, for buttons and links.
- **Accent (#F59F00):** mango, for badges, stars and celebrations.
- **Ink (#2B1B2E):** plum-black text.

## Typography

Quicksand for headings, Nunito for body text. Labels are bold and short.

## Layout

Comfortable spacing, centred cards, nothing cramped.

## Elevation & Depth

Plush. Cards float on a soft raspberry-tinted glow and primary buttons glow a little too.

## Shapes

Big round corners: 16px on controls and 24px on cards.

## Motion

Bouncy and cheerful. Buttons squash a little when pressed; new things spring in and overshoot slightly.

## Components

Raspberry pill-ish buttons with white text. Cards are white on the peach canvas.

## Do's and Don'ts

- Do celebrate success with the mango accent.
- Don't use the bounce on error messages; keep those calm.
