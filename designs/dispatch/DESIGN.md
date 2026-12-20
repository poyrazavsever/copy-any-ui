---
version: alpha
name: Dispatch
description: An editorial journal in white and black, with heavy condensed upper-case headings, square corners, faint hairline arcs and tall dark cover cards.
colors:
  canvas: "#FFFFFF"
  surface: "#F5F5F3"
  ink: "#0B0B0B"
  ink-muted: "#5E5E5A"
  primary: "#0B0B0B"
  on-primary: "#FFFFFF"
  accent: "#E8642C"
  hairline: "#E4E4E0"
  error: "#C0341D"
  canvas-dark: "#0D0D0C"
  on-dark: "#F2F1EC"
  primary-dark: "#F2F1EC"
  on-primary-dark: "#0D0D0C"
  error-dark: "#FF7B5E"
typography:
  display-lg:
    fontFamily: Anton
    fontSize: 60px
    fontWeight: 400
    lineHeight: 0.92
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Fragment Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 0px
  md: 0px
  lg: 0px
spacing:
  sm: 8px
  md: 16px
  lg: 40px
motion:
  fast:
    duration: 200ms
    timingFunction: ease-out
  base:
    duration: 400ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 44px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    borderWidth: 1px
    borderColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
  input:
    rounded: "{rounded.sm}"
    height: 44px
    padding: 0 14px
  badge:
    rounded: "{rounded.sm}"
    padding: 0 12px
    typography: "{typography.code}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A studio journal that reads like a printed index. Plain white, black type, and headlines set in a heavy condensed face, all capitals, stacked tight. Articles are tall covers with their category, date and title laid over the art, and a few hairline arcs drift across the page like compass marks on layout paper. For blogs, changelogs and publications that want an editorial voice without ornament.

## Colors

- **Canvas (#FFFFFF):** paper white; dark mode is warm near-black.
- **Ink (#0B0B0B):** text, buttons and active filters. Muted text is a neutral grey that passes 4.5:1.
- **Primary (#0B0B0B):** the same black, because the button should read like ink, not a brand colour. It flips to off-white in dark mode.
- **Accent (#E8642C):** a print orange, used inside cover art only.
- Cover cards are always dark, whatever the mode, with white type over a top and bottom scrim.

## Typography

Anton for headings and card titles: condensed, heavy, upper case, line height under 1. Hanken Grotesk for intros and excerpts. Fragment Mono for categories, dates, counts and filters, small and lowercase-friendly.

## Layout

A narrow left column holds the heading at the top and the intro and button at the bottom; the right side holds filters and a horizontal row of 3:5 cover cards that runs off the edge. On narrow screens it stacks and the cards become a swipeable row at 82% width.

## Elevation & Depth

None. No shadows, no borders on cards; depth comes only from the dark covers against white.

## Shapes

Square everywhere: buttons, chips and cards have 0 radius. Arcs are the only curves.

## Motion

Lively and editorial. Arcs draw themselves in, heading words rise out of a mask, cards slide up one after another when the filter changes, and the cover art slowly zooms on hover while the underline under "Read article" wipes away.

## Components

Black block button with an arrow, mono filter chips, square arrow buttons, cover cards, a thin progress rule with a count.

## Do's and Don'ts

- Do keep headings to two or three words per line, in capitals.
- Do keep the arcs at under 10% ink.
- Don't round corners or add shadows to cards.
