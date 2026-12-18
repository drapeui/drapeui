---
version: alpha
name: Slate
description: A professional, neutral interface for business tools, with cool greys and a confident blue.
colors:
  canvas: "#F7F9FB"
  surface: "#FFFFFF"
  surface-soft: "#EEF2F6"
  ink: "#121A26"
  ink-muted: "#586474"
  primary: "#2F5BD3"
  on-primary: "#FFFFFF"
  accent: "#0E9F8E"
  hairline: "#DCE2E9"
  error: "#C53030"
  canvas-dark: "#0E131B"
  on-dark: "#E7ECF2"
  primary-dark: "#7B9CF0"
  on-primary-dark: "#0E131B"
  error-dark: "#F27878"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.02em
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 4px
  md: 6px
  lg: 10px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 100ms
    timingFunction: ease-out
  base:
    duration: 180ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  slow:
    duration: 280ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 34px
    padding: 0 14px
    shadow: 0 1px 2px rgba(18, 26, 38, 0.08)
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: 0 1px 2px rgba(18, 26, 38, 0.05)
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.md}"
    height: 34px
    padding: 0 10px
    shadow: 0 1px 2px rgba(18, 26, 38, 0.04)
  badge:
    rounded: "{rounded.sm}"
    padding: 1px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Professional and precise. A neutral base for dashboards, admin panels and B2B tools, where the content matters more than the chrome.

## Colors

- **Canvas (#F7F9FB):** cool off-white; cards are white.
- **Ink (#121A26):** blue-black text; muted text is slate grey.
- **Primary (#2F5BD3):** a confident blue for actions.
- **Accent (#0E9F8E):** teal, for charts and positive numbers.

## Typography

Inter throughout, at 15px for body text. JetBrains Mono for IDs and code.

## Layout

Information-dense but orderly: 8px grid, consistent 16px gutters.

## Elevation & Depth

Barely there. A hairline border and a 1px shadow lift cards just off the canvas.

## Shapes

Modest 6px corners on controls and 10px on cards.

## Motion

Subtle. Short fades and small movements that confirm an action without drawing attention.

## Components

Solid blue primary buttons; secondary buttons are white with a hairline border. Tables use hairline rows, no zebra stripes.

## Do's and Don'ts

- Do use teal and blue for data before reaching for more colours.
- Don't use large type for decoration; keep hierarchy through weight.
