---
version: alpha
name: Tally
description: An invoicing moment in cool paper greys, with a chunky white date block, sharp mono numerals and one red rubber stamp.
colors:
  canvas: "#E7E8EB"
  surface: "#F1F2F4"
  ink: "#17181C"
  ink-muted: "#55585F"
  primary: "#1E1F24"
  on-primary: "#FFFFFF"
  accent: "#C8372D"
  hairline: "#D9DADF"
  error: "#B3261E"
  canvas-dark: "#121316"
  on-dark: "#E9EAEE"
  primary-dark: "#F2F3F5"
  on-primary-dark: "#141518"
  error-dark: "#FF6B5E"
typography:
  display-lg:
    fontFamily: Funnel Display
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.01em
  body-md:
    fontFamily: Funnel Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Funnel Sans
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.18em
  code:
    fontFamily: Martian Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 4px
  md: 10px
  lg: 22px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 200ms
    timingFunction: ease-out
  base:
    duration: 380ms
    timingFunction: cubic-bezier(0.5, 0, 0.8, 0.4)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 34px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: 999px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: 0 5px 0 #D9DADF, 0 13px 0 #1E1F24
  input:
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
  badge:
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
    padding: 2px 8px
    borderWidth: 2px
    borderColor: "{colors.accent}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The "mark as paid" moment of an invoicing app, shown as an object on a desk. An invoice lies in perspective, a chunky white date block with three scroll wheels sits on top of it, and confirming slams a red rubber stamp onto the paper. Precise and tactile: cool greys, mono numbers, one red.

## Colors

- **Canvas (#E7E8EB):** cool desk grey; the invoice is white on it.
- **Primary (#1E1F24):** graphite, for the toast bar and the block's base.
- **Accent (#C8372D):** stamp red, only for the stamp and the live dot. Never for buttons.
- **Ink (#17181C):** text. Muted text is a slate grey at 6:1.
- **Dark mode:** the desk goes to near-black, the sheet to graphite, and the stamp brightens to #FF6B5E.

## Typography

Funnel Display for the invoice title and the stamp's date, heavy and upper-case on the stamp. Funnel Sans for labels and copy; small labels are spaced capitals. Martian Mono for every number: quantities, amounts, dates and wheel values.

## Layout

The date block floats over the top-right of the sheet on wide screens and sits centred above it on narrow ones. The sheet runs off the bottom of the frame under a fade, and a dark pill toast sits centred at the bottom with the status, Undo and the confirm button.

## Elevation & Depth

The date block is the hero object: a white face, a pale side edge and a graphite base drawn as stacked solid shadows, with one long soft shadow on the desk. The sheet has one soft shadow; everything else is flat.

## Shapes

The block at 22px, the toast and buttons fully round, the sheet nearly square at 4px. The stamp is a double-ruled rounded rectangle, tilted 6 degrees.

## Motion

Physical and quick. The stamp drops from above at 2.3x scale and slams down with a small rebound, and the sheet dips a few pixels as it lands. Undo lifts the stamp up and away. Wheels snap row by row as they scroll; the toast text swaps with a short rise.

## Components

Scroll wheels for day, month and year with a highlight band on the selected row; the invoice sheet with a mono line-item table; the rubber stamp; a dark toast with a text Undo and a white confirm pill.

## Do's and Don'ts

- Do set every number in the mono face.
- Do keep red for the stamp and its dot only.
- Don't stamp anything but a date and a word.
- Don't tilt the date block; only the paper lies in perspective.
