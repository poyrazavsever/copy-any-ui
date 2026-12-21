---
version: alpha
name: Gavel
description: A white, gallery-quiet auction lot page in black ink, where the only colour is the artwork. Heavy italic grotesk titles, outlined pill chips, thin-line icons beside right-aligned values and one big black "Place a Bid" pill.
colors:
  canvas: "#FFFFFF"
  surface: "#F4F4F3"
  surface-soft: "#EBEBEA"
  ink: "#0B0B0C"
  ink-muted: "#636368"
  primary: "#0B0B0C"
  on-primary: "#FFFFFF"
  accent: "#D92B4B"
  hairline: "#E4E4E2"
  error: "#C8281E"
  canvas-dark: "#0E0E0F"
  on-dark: "#F4F4F2"
  primary-dark: "#F4F4F2"
  on-primary-dark: "#0E0E0F"
  error-dark: "#FF7D72"
typography:
  display-lg:
    fontFamily: Archivo
    fontSize: 34px
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: -0.025em
  body-md:
    fontFamily: Archivo
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Archivo
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  value:
    fontFamily: Archivo
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 8px
  md: 12px
  lg: 24px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.3, 0, 0, 1)
  base:
    duration: 280ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 52px
    padding: 0 28px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    borderWidth: 1.5px
    borderColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: none
  chip:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 30px
    padding: 0 12px
    borderWidth: 1.5px
    borderColor: "{colors.ink}"
  input:
    rounded: "{rounded.full}"
    height: 44px
    padding: 0 16px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The lot page of an invented online auction house, Halden & Rook, during a live sale. Pure white with black ink and nothing else, so the artwork does all the talking: a big flat, bold, colourful picture, then a heavy italic title, the artist as an outlined pill, three facts (estimate, current bid, time left) in a label-and-value list, the other lots as small tagged tiles and one black pill to bid. Quiet like a gallery wall, decisive like a paddle in the air. For auctions, marketplaces, drops and any detail page where one object is the hero.

## Colors

- **Canvas (#FFFFFF):** the page and the bid sheet. In dark mode a soft black (#0E0E0F) with off-white ink.
- **Ink (#0B0B0C):** text, outlines, icons and the Place a Bid pill. Muted grey (#636368) only for labels and timestamps.
- **Surface (#F4F4F3):** behind the artwork tiles and the bid history rows, nowhere else.
- **Hairline (#E4E4E2):** dividers between the facts.
- **Accent (#D92B4B):** a single small red for the live dot and a filled heart. Never on buttons or text blocks.
- **Artwork:** each lot's drawing brings its own palette (magentas, greens, pinks, oranges); the interface never borrows it.

## Typography

Archivo throughout. Titles 800 weight, italic, tight (-0.025em) and large: 34px on desktop, 26px on phones. Labels 13px semibold, values 15px medium and right-aligned with tabular figures. Geist Mono 11px for lot numbers in the history and times.

## Layout

Two columns on desktop: the artwork with the other lots under it on the left, the lot facts, history and the bid pill on the right. On phones it reads like the app: artwork full width on top, facts, lots, and the black pill floating at the bottom of the screen.

## Elevation & Depth

No shadows on the page. The bid sheet slides over the facts column with a white fill, a 1.5px ink top edge and a dimmed backdrop; that is the only layering.

## Shapes

24px corners on the artwork and bid sheet, 12px on lot tiles, full pills for the bid button, artist chip and increments, a round 34px outlined heart. Lot tags are white rectangles with 6px corners and a 1.5px black outline.

## Motion

Calm, with a soft overshoot on cubic-bezier(0.16, 1, 0.3, 1). The time left ticks every second; a new bid rolls the current bid's digits up and slides a row into the history; switching lots crossfades the artwork and re-staggers the facts; the heart pops; the details fold open; the bid sheet rises from the bottom.

## Components

Artist chip: outlined pill with a round monogram. Fact row: thin-line icon, label, right-aligned value. Lot tile: drawn artwork with a "Lot 39" tag. Place a Bid: full-width black pill, 52px. Bid sheet: increment pills, a stepper, the resulting bid, a confirm pill. History row: bidder, time, amount.

## Do's and Don'ts

- Do keep the interface black and white; colour belongs to the art.
- Do right-align every amount and use tabular figures.
- Don't add a second filled button; everything else is outlined or text.
- Don't crop the artwork with gradients or overlays.
