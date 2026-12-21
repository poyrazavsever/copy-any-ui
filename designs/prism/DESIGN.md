---
version: alpha
name: Prism
description: A crisp colour-tool look. Neutral white chrome and black ink step aside so the palette carries all the colour, set in a geometric sans with a mono for values, on 14px corners.
colors:
  canvas: "#FFFFFF"
  surface: "#F5F5F5"
  surface-soft: "#EDEDED"
  ink: "#111111"
  ink-muted: "#5C5C5C"
  primary: "#111111"
  on-primary: "#FFFFFF"
  hairline: "#E5E5E5"
  error: "#C8231A"
  canvas-dark: "#111111"
  card-dark: "#1A1A1A"
  on-dark: "#F2F2F2"
  primary-dark: "#F2F2F2"
  on-primary-dark: "#111111"
  error-dark: "#FF7B72"
typography:
  display-lg:
    fontFamily: Red Hat Display
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.02em
  body-md:
    fontFamily: Red Hat Display
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Red Hat Display
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Red Hat Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 8px
  md: 10px
  lg: 14px
  full: 9999px
spacing:
  sm: 8px
  md: 12px
  lg: 24px
motion:
  fast:
    duration: 120ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  base:
    duration: 260ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 30px
    padding: 0 12px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A palette generator. Five full-height swatches fill the middle of the page, each with its name, its hex code, a contrast rating and controls to lock, copy or drag it. Press Space or Generate and every unlocked swatch changes. Harmony chips choose how the colours relate, and a small product card underneath wears the palette as you build it. The chrome is pure white and black so nothing competes with the swatches.

## Colors

- **Canvas (#FFFFFF):** the app chrome; #111111 in dark mode.
- **Ink (#111111):** all chrome text and the primary button; muted (#5C5C5C) for captions.
- **Surface (#F5F5F5):** chips, secondary buttons and the hint bar.
- **The palette:** the swatches are the only colour. Text on a swatch is white or black, whichever contrasts more.

## Typography

Red Hat Display for the chrome: bold for the title, semibold for buttons and swatch names. Red Hat Mono for hex codes, contrast ratios and keyboard hints.

## Layout

A toolbar on top (title, harmony chips, Generate, Export), the swatch band filling the middle, and the preview card plus a hint bar below. On wide screens swatches are columns; on phones they become stacked rows and dragging works vertically.

## Elevation & Depth

Flat. The swatch band is one rounded block with no gaps; a dragged swatch lifts with a neutral shadow while it moves.

## Shapes

14px corners on the swatch band and the preview card, 10px on buttons, full pills for chips and contrast ratings.

## Motion

Lively and quick. Swatches wipe up one after another on entry. Generating tweens each colour and rolls the changed hex characters into place. Locks pop, the "Copied" tooltip pops above the code, dragged swatches slide their neighbours aside, and the preview card recolours in step. The bars in the preview card keep moving.

## Components

Swatch (name, hex button, contrast pill, lock, drag handle). Harmony chips. Generate and Export buttons. Copied tooltip. Preview card that recolours with the palette.

## Do's and Don'ts

- Do keep the chrome black, white and grey.
- Do pick white or black text per swatch by contrast, never a tint.
- Don't add gaps or borders between swatches; the band is one object.
- Don't regenerate a locked swatch.
