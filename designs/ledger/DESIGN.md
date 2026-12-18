---
version: alpha
name: Ledger
description: A bright, polished interface for payments and finance, with deep navy type and a violet-blue action colour. Inspired by Stripe.
colors:
  canvas: "#FFFFFF"
  surface: "#FFFFFF"
  surface-soft: "#F4F6FA"
  ink: "#0B2440"
  ink-muted: "#516079"
  primary: "#5A4FF0"
  on-primary: "#FFFFFF"
  accent: "#0AA5A5"
  hairline: "#E1E6EE"
  error: "#D1334B"
  canvas-dark: "#0A1628"
  on-dark: "#EAF0F8"
  primary-dark: "#8C84FF"
  on-primary-dark: "#0A1628"
  error-dark: "#FF7A8A"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: -0.025em
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Source Code Pro
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 4px
  md: 6px
  lg: 12px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 120ms
    timingFunction: ease-out
  base:
    duration: 200ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  slow:
    duration: 320ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 16px
    typography: "{typography.label}"
    shadow: 0 1px 1px rgba(11, 36, 64, 0.08), 0 2px 6px rgba(90, 79, 240, 0.22)
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 28px
    shadow: 0 2px 5px rgba(11, 36, 64, 0.06), 0 15px 35px rgba(11, 36, 64, 0.08)
    borderWidth: 0
  input:
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
    shadow: 0 1px 2px rgba(11, 36, 64, 0.06)
  badge:
    rounded: 999px
    padding: 1px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Polished and trustworthy, for checkout, billing and developer docs. White space, navy type and a violet-blue that says "continue".

## Colors

- **Canvas (#FFFFFF):** white, with soft blue-grey panels.
- **Ink (#0B2440):** deep navy text; muted text is a blue-grey.
- **Primary (#5A4FF0):** violet-blue, for buttons and links.
- **Accent (#0AA5A5):** teal, for success and charts.

## Typography

Inter throughout, with large, tight headlines. Source Code Pro for API keys and code samples.

## Layout

Clean grids with plenty of white space. Forms are short and centred.

## Elevation & Depth

Layered and polished. Cards float on wide, soft shadows with no outline; buttons carry a faint coloured shadow.

## Shapes

Small 6px corners on controls, 12px on cards; soft, low shadows on raised cards.

## Motion

Smooth and lively: panels glide in, buttons respond instantly.

## Components

Violet-blue primary buttons with white text. Cards are white with a hairline border.

## Do's and Don'ts

- Do show amounts in the navy ink, never in the accent colours.
- Don't use more than one primary button per form.
