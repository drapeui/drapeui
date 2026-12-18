---
version: alpha
name: Nightshift
description: A focused dark interface for product teams, with graphite surfaces and a soft indigo accent. Inspired by Linear.
colors:
  canvas: "#0F1012"
  surface: "#17181B"
  surface-soft: "#1E1F23"
  ink: "#EDEEF0"
  ink-muted: "#8D919A"
  primary: "#5B66CF"
  on-primary: "#FFFFFF"
  accent: "#4CB782"
  hairline: "#26282D"
  error: "#EB5757"
  canvas-light: "#FBFBFC"
  on-light: "#18191C"
  primary-light: "#4F5AC4"
  on-primary-light: "#FFFFFF"
  error-light: "#C93B3B"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.025em
  body-md:
    fontFamily: Inter
    fontSize: 14px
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
  md: 12px
  lg: 24px
motion:
  fast:
    duration: 100ms
    timingFunction: ease-out
  base:
    duration: 160ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  slow:
    duration: 260ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 32px
    padding: 0 12px
    typography: "{typography.label}"
    shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08)
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.md}"
    height: 32px
    padding: 0 10px
  badge:
    rounded: 999px
    padding: 0 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Minimal and precise, built for long working sessions. Graphite layers, small type and a single soft indigo for action.

## Colors

- **Canvas (#0F1012):** near black; surfaces step up in graphite.
- **Ink (#EDEEF0):** off-white text; muted text is a cool grey.
- **Primary (#5B66CF):** soft indigo for buttons, selection and focus.
- **Accent (#4CB782):** green for done states and positive trends.

## Typography

Inter at 14px for body text, 13px for labels. JetBrains Mono for issue IDs and code.

## Layout

Dense lists with clear rows. A narrow sidebar, content first.

## Elevation & Depth

Layers by tone, not shadow: each surface is a shade lighter, with a hairline edge.

## Shapes

Small 6px corners and hairline borders.

## Motion

Quick and subtle. Panels slide a few pixels and fade; nothing bounces.

## Components

Indigo primary buttons; secondary buttons are graphite with a hairline. Rows highlight on hover with a slightly lighter graphite.

## Do's and Don'ts

- Do keep colour for status and action; the rest is greyscale.
- Don't use large shadows; separate layers with tone.
