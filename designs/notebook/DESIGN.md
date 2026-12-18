---
version: alpha
name: Notebook
description: A quiet, document-first interface with soft warm greys and plain black text. Inspired by Notion.
colors:
  canvas: "#FFFFFF"
  surface: "#FFFFFF"
  surface-soft: "#F6F5F2"
  ink: "#34322D"
  ink-muted: "#6E6C65"
  primary: "#1F6FC4"
  on-primary: "#FFFFFF"
  accent: "#D9730D"
  hairline: "#E8E6E1"
  error: "#D44C47"
  canvas-dark: "#191919"
  on-dark: "#E6E5E1"
  primary-dark: "#5AA1E8"
  on-primary-dark: "#191919"
  error-dark: "#F07C75"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.2
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  code:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 3px
  md: 5px
  lg: 8px
spacing:
  sm: 6px
  md: 12px
  lg: 24px
motion:
  fast:
    duration: 100ms
    timingFunction: ease-out
  base:
    duration: 180ms
    timingFunction: ease-out
  slow:
    duration: 280ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 32px
    padding: 0 12px
    shadow: none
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
    rounded: "{rounded.sm}"
    padding: 0 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Minimal and quiet; the document is the interface. Plain text on white, soft warm greys for structure, and colour only where it means something.

## Colors

- **Canvas (#FFFFFF):** white pages; sidebars and blocks use a warm grey.
- **Ink (#34322D):** warm near-black text; muted text is a warm grey.
- **Primary (#1F6FC4):** blue for primary buttons and links.
- **Accent (#D9730D):** orange, for tags and callouts.

## Typography

Inter at 16px with a relaxed line height; big bold page titles. JetBrains Mono for code blocks.

## Layout

A centred reading column with a calm sidebar. Blocks stack with small, even gaps.

## Elevation & Depth

Flat. A hairline here and there; nothing floats.

## Shapes

Barely rounded: 5px on controls.

## Motion

Subtle. Hover states fade in quickly; menus appear with a short fade.

## Components

Most buttons are plain text that gets a grey background on hover; the primary button is blue. Callouts are warm grey blocks.

## Do's and Don'ts

- Do let headings and white space create the structure.
- Don't add borders around every block.
