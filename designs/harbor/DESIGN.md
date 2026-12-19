---
version: alpha
name: Harbor
description: A calm, sea-washed interface with deep navy ink and a single coral accent.
colors:
  canvas: "#F6F8FA"
  surface: "#FFFFFF"
  surface-soft: "#E9EEF3"
  ink: "#10243A"
  ink-muted: "#4F6175"
  primary: "#1E4E79"
  on-primary: "#FFFFFF"
  accent: "#FF7A59"
  hairline: "#D9E1E8"
  error: "#C2412D"
  canvas-dark: "#0B1724"
  on-dark: "#E6EDF4"
  primary-dark: "#7FB2E5"
  on-primary-dark: "#0B1724"
  error-dark: "#F59A86"
typography:
  display-lg:
    fontFamily: Nunito Sans
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.015em
  body-md:
    fontFamily: Nunito Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Nunito Sans
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.3
rounded:
  sm: 6px
  md: 12px
  lg: 16px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 140ms
    timingFunction: ease-out
  enter:
    duration: 240ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 380ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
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
    shadow: 0 1px 2px rgba(16, 36, 58, 0.05), 0 6px 18px rgba(16, 36, 58, 0.06)
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 14px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Quiet and confident, like a harbour at first light. Navy carries the work, and the coral accent is the only loud thing on the page.

## Colors

- **Canvas (#F6F8FA):** a cool, washed white behind everything. Cards sit on pure white.
- **Primary (#1E4E79):** deep navy for buttons, links and selection.
- **Accent (#FF7A59):** coral, used sparingly: one highlight per screen.
- **Ink (#10243A):** navy-black text; muted text is a slate grey.
- **Error (#C2412D):** a brick red that stays apart from the coral.

## Typography

Nunito Sans throughout. Headings are bold with slightly tightened tracking; body text is 16px with an easy 1.5 line height.

## Layout

Even and orderly. 24px between sections, 16px inside groups, forms in a single comfortable column.

## Shapes

Rounded but not soft: 12px on controls, 16px on cards, small 6px tags.

## Motion

Calm. Things glide in over about 240ms and settle without bouncing. Hovers are quick, at 140ms.

## Components

Primary buttons are navy with white text, 40px tall. Cards are white with a hairline border and a faint, cool shadow. Badges are small rounded tags, not pills.

## Do's and Don'ts

- Do keep coral for one thing per screen: a highlight, a badge or a key number.
- Don't put coral text on the canvas; it isn't readable at body size.
- Don't add bounce. Harbor moves like still water.
