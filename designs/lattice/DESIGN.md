---
version: alpha
name: Lattice
description: A personal-site look on very dark grey, with dim group headings, plain rows on hairlines and a contributions grid in violet squares.
colors:
  canvas: "#0E0E10"
  surface: "#141416"
  surface-soft: "#1B1B1E"
  ink: "#E6E6E8"
  ink-muted: "#7C7C84"
  primary: "#8B7CF6"
  on-primary: "#0E0E10"
  accent: "#B4A9FF"
  hairline: "#232326"
  error: "#F27166"
  canvas-light: "#FAFAF9"
  on-light: "#18181B"
  primary-light: "#6046E0"
  on-primary-light: "#FFFFFF"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 3px
  md: 6px
  lg: 10px
spacing:
  sm: 8px
  md: 16px
  lg: 40px
motion:
  fast:
    duration: 150ms
    timingFunction: ease-out
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  slow:
    duration: 700ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 14px
    typography: "{typography.label}"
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
    height: 36px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A personal site that reads like a well-kept index. Very dark grey, quiet grey type, dim group headings and plain rows on hairlines. The only colour is a year of work drawn as a grid of small violet squares. For portfolios, changelogs and about pages.

## Colors

- **Canvas (#0E0E10):** very dark grey, a hint cool.
- **Surface (#141416):** almost the canvas; used rarely.
- **Ink (#E6E6E8):** soft white for titles; muted grey for dates and headings.
- **Primary (#8B7CF6):** violet, in four steps on the grid. Green and amber are alternate grid palettes.

## Typography

Inter at reading sizes only; no display type. Titles are 15px regular, headings are the same size in a dimmer grey. Geist Mono for dates, counts and read times.

## Layout

One narrow column. Each group is a dim heading followed by rows: title left, date right, a hairline between rows. Generous space between groups.

## Elevation & Depth

Flat. Hairlines separate; nothing is raised. The tooltip is the only floating element.

## Shapes

Small radii: 3px on grid squares, 6px on controls.

## Motion

Calm and quiet. The grid fills in column by column like a year passing; rows brighten on hover. No bounce, nothing loud.

## Components

Text rows with an underlined current item, a contributions grid with a tooltip, a count line, and small round swatches to switch the grid colour.

## Do's and Don'ts

- Do keep colour inside the grid.
- Do put dates and counts in the mono face.
- Don't add cards, icons on every row or bright headings.
