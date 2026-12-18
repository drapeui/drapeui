---
version: alpha
name: Terminal
description: A crisp dark interface in monospace, with phosphor green actions and an amber highlight.
colors:
  canvas: "#0C0F0D"
  surface: "#131916"
  surface-soft: "#1A221E"
  ink: "#D7F2DE"
  ink-muted: "#86A48F"
  primary: "#3DDC84"
  on-primary: "#04140A"
  accent: "#F2C14E"
  hairline: "#24312A"
  error: "#FF6B5E"
  canvas-light: "#F4F7F4"
  on-light: "#0F1A13"
  primary-light: "#177A45"
  on-primary-light: "#FFFFFF"
  error-light: "#C92A2A"
typography:
  body-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
  display-lg:
    fontFamily: JetBrains Mono
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.02em
  code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 2px
  md: 4px
spacing:
  sm: 8px
  md: 16px
motion:
  fast:
    duration: 80ms
    timingFunction: steps(2, end)
  base:
    duration: 140ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  slow:
    duration: 240ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 30px
    padding: 0 12px
    shadow: none
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 16px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.sm}"
    height: 30px
    padding: 0 10px
  badge:
    rounded: "{rounded.sm}"
    padding: 0 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Crisp and fast, for developer tools and dashboards. Everything is monospace, the background is near black, and green means "go".

## Colors

- **Canvas (#0C0F0D):** near black with a hint of green.
- **Ink (#D7F2DE):** pale phosphor text; muted text is a grey-green.
- **Primary (#3DDC84):** phosphor green, with dark text on it.
- **Accent (#F2C14E):** amber, for warnings and highlights.

## Typography

JetBrains Mono everywhere, at 14px for body text. Headings are bold, not bigger than they need to be.

## Layout

Dense but aligned. Columns line up on the character grid.

## Elevation & Depth

Flat. Panels are outlined in 1px hairlines; nothing casts a shadow.

## Shapes

Tight 4px corners and 1px hairlines.

## Motion

Snappy. Short durations and a quick, decisive ease-out; small state changes can step.

## Components

Buttons are solid green with dark text. Inputs look like prompts: dark, bordered, with a green focus ring.

## Do's and Don'ts

- Do keep green for actions and success.
- Don't add a second sans-serif font.
