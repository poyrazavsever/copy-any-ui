---
version: alpha
name: Hopper
description: A calm, near-white upload card with a dashed drop zone, crisp black text, one cobalt action colour and small tinted file-type tiles like icons in a folder.
colors:
  canvas: "#FAFAF9"
  surface: "#FFFFFF"
  surface-soft: "#F1F1EF"
  ink: "#111111"
  ink-muted: "#5E5E5A"
  primary: "#2B59FF"
  on-primary: "#FFFFFF"
  accent: "#2B59FF"
  file-pdf: "#C92A2A"
  file-fig: "#6D3FD9"
  file-xls: "#1E7A43"
  file-zip: "#9A6200"
  success: "#1E7A43"
  hairline: "#E6E6E3"
  error: "#C92A2A"
  canvas-dark: "#111113"
  on-dark: "#EEEEEC"
  card-dark: "#19191C"
  muted-foreground-dark: "#A3A39E"
  hairline-dark: "#2A2A2E"
  primary-dark: "#7C9BFF"
  on-primary-dark: "#0B1033"
  error-dark: "#FF8A80"
typography:
  display-lg:
    fontFamily: Figtree
    fontSize: 36px
    fontWeight: 650
    lineHeight: 1.08
    letterSpacing: -0.025em
  title-md:
    fontFamily: Figtree
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
  body-md:
    fontFamily: Figtree
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Figtree
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 8px
  md: 14px
  lg: 20px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 150ms
    timingFunction: ease-out
  base:
    duration: 260ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  slow:
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: 0 1px 2px rgba(17, 17, 17, 0.04), 0 12px 32px rgba(17, 17, 17, 0.06)
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 6px
  input:
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The upload step of a proposal tool: attach the files a client needs and send them on. One white card on a near-white page, a dashed drop zone that really accepts files, and a list of rows that fill, check off, or fail clearly. Calm and precise, so the progress is the only thing that moves.

## Colors

- **Canvas (#FAFAF9):** warm near-white; in dark mode #111113.
- **Surface (#FFFFFF):** the card. Crisp black ink (#111111) and a muted grey (#5E5E5A) for sizes and speeds.
- **Primary (#2B59FF):** cobalt for the Attach button, progress bars, the browse link and the drop zone while a file hovers over it.
- **File types:** PDF red, Figma violet, sheet green, archive amber, each as a pale tinted tile with a dark label of the same hue. They only mark file types.
- **Error (#C92A2A):** the too-large message and its row outline.

## Typography

Figtree throughout: semibold for the heading and file names, regular for text. JetBrains Mono, small, for sizes, percentages, speeds and the type labels on tiles.

## Layout

Copy and three short notes on the left, the upload card on the right on wide screens; on a phone the card follows the heading at full width. Inside the card: header, drop zone, file rows, and a footer with the total and the buttons. Rows are full-width with a 40px tile, two text lines and the action at the end.

## Elevation & Depth

The card lifts on a faint two-layer shadow; everything inside is flat and divided by hairlines. The drop zone is drawn with a dashed line on a very slightly tinted fill.

## Shapes

20px card corners, 14px for the drop zone and buttons, 8px tiles and badges. Progress bars are full pills.

## Motion

Quiet and steady. While a file is dragged over the zone the dashes march, the zone grows a touch and the stacked file icon lifts. Bars fill at each file's own speed; a check draws itself when a file lands. A file that is too large shakes once and offers Retry. Removing a row folds it shut.

## Components

Drop zone with an icon, a line of help, a Browse button and a sample-files link. File row: type tile, name, size and speed, progress bar, percentage, and a remove or retry button. Footer: total size, Cancel, and the Attach button with the count.

## Do's and Don'ts

- Do show size, speed and percentage in mono so the numbers do not jump.
- Do keep file-type colours on the tiles only.
- Don't hide the failure in a toast; the row says what went wrong and how to fix it.
- Don't animate anything that is not progress or a response to the hand.
