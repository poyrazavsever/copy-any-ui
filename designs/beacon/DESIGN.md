---
version: alpha
name: Beacon
description: A quiet, neutral command palette floating over a misty olive landscape, with a near-white panel, plain-text tabs, grouped rows in slightly darker inset blocks and small grey key caps; no colour except a restrained olive for focus.
colors:
  canvas: "#E2E1DA"
  surface: "#FAFAF8"
  surface-soft: "#F2F2EF"
  ink: "#26261F"
  ink-muted: "#5C5C53"
  primary: "#565C40"
  on-primary: "#FFFFFF"
  focus: "#6B7350"
  keycap: "#ECECE8"
  hill-far: "#C3C2B0"
  hill-mid: "#A6A88E"
  hill-near: "#8A8F72"
  hairline: "#E4E3DD"
  error: "#B23A2A"
  canvas-dark: "#1C1D19"
  card-dark: "#26271F"
  on-dark: "#ECECE6"
  on-dark-muted: "#A3A396"
  hairline-dark: "#36372F"
  primary-dark: "#C2C9A2"
  on-primary-dark: "#1F2214"
  error-dark: "#F08A78"
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.3
  body-md:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.2
rounded:
  sm: 5px
  md: 10px
  lg: 16px
  full: 9999px
spacing:
  sm: 4px
  md: 8px
  lg: 14px
motion:
  fast:
    duration: 120ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 200ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 340ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 32px
    padding: 0 12px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 32px
    padding: 0 12px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 10px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
    shadow: 0 1px 2px rgba(38,38,31,0.05), 0 32px 64px -24px rgba(38,38,31,0.28)
  badge:
    backgroundColor: "{colors.keycap}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    height: 20px
    padding: 0 6px
  input:
    rounded: "{rounded.md}"
    height: 38px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The command palette of a field-research notes app, shown the way you meet it: one small light panel floating in the middle of a hazy landscape. Overcast pale sky, olive and sage hills fading into mist, a darker slope in front. The palette itself is near-white and tidy: a search field with key caps, plain-text tabs, and commands grouped in slightly darker inset blocks. Quiet and neutral; nothing competes with what you type.

## Colors

- **Landscape:** sky #D9D8D0, hills #C3C2B0, #A6A88E and #8A8F72, a foreground slope near #6E7358, with pale fog bands between. At dusk (dark mode) the same layers go to warm charcoal and moss.
- **Surface (#FAFAF8):** the palette, with a 1px hairline (#E4E3DD).
- **Surface soft (#F2F2EF):** the inset group blocks and the selected tab pill.
- **Key caps (#ECECE8):** small grey caps with muted text.
- **Ink (#26261F) and muted (#5C5C53):** command labels and group headings.
- **Focus (#6B7350):** the only accent, a restrained olive used for focus rings and matched letters' underline.

## Typography

Geist, small and even: 15px for the query, 13px regular for command labels, 11px medium for group headings and tabs. Geist Mono for key caps. Matched letters in a query turn darker and medium weight.

## Layout

The palette is centred over the landscape, 440px wide on desktop and the full width less 12px on phones. Inside: the search field, the tab row, then a scrolling list of groups, each a heading above an inset block of rows, and a one-line footer for hints and results.

## Elevation & Depth

One elevation: the palette floats on a very soft, wide neutral shadow. Inside, depth is only tone: the inset blocks are a step darker than the panel, the highlighted row a step darker again.

## Shapes

16px palette, 10px search field and inset blocks, 8px rows, 5px key caps, full pill for the active tab.

## Motion

Short and soft. The highlight slides between rows as you arrow, the tab pill slides between tabs, rows filter with a quick fade, a run command blinks once and its result appears in the footer, the palette scales in when reopened with Ctrl K. The fog drifts very slowly behind it.

## Components

Search field: icon, query, two key caps. Tab: plain text, active in a pale pill. Command row: outline icon, label with matched letters, right-aligned key caps. Group block: small grey heading over an inset rounded block. Footer: key hints, or the last result with a check.

## Do's and Don'ts

- Do keep the palette neutral; colour belongs to the landscape.
- Do keep key caps small, grey and right-aligned.
- Don't add icons with colour fills or badges to rows.
- Don't use a dark overlay over the landscape; the palette floats in daylight.
