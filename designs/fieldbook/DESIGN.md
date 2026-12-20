---
version: alpha
name: Fieldbook
description: A botanist's survey ledger on parchment, with typewriter labels, one copperplate script for specimen names, faded maps and hand-drawn plates.
colors:
  canvas: "#EDE6D3"
  surface: "#E5DDC7"
  surface-soft: "#DED5BD"
  ink: "#2B2620"
  ink-muted: "#5B5345"
  primary: "#3B342A"
  on-primary: "#F3EEDF"
  accent: "#8A3A22"
  hairline: "#CFC5AC"
  error: "#9B2C1F"
  canvas-dark: "#1A1712"
  on-dark: "#E7DFCB"
  primary-dark: "#E7DFCB"
  on-primary-dark: "#1A1712"
  error-dark: "#F08A70"
typography:
  display-lg:
    fontFamily: Pinyon Script
    fontSize: 40px
    fontWeight: 400
    lineHeight: 1.1
  body-md:
    fontFamily: Courier Prime
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Courier Prime
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: 0.12em
  code:
    fontFamily: Special Elite
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.3
rounded:
  sm: 2px
  md: 3px
  lg: 4px
spacing:
  sm: 6px
  md: 12px
  lg: 20px
motion:
  fast:
    duration: 200ms
    timingFunction: ease-out
  base:
    duration: 500ms
    timingFunction: cubic-bezier(0.45, 0, 0.25, 1)
  slow:
    duration: 1000ms
    timingFunction: cubic-bezier(0.45, 0, 0.25, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 12px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 14px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 10px
  badge:
    rounded: "{rounded.sm}"
    padding: 1px 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A field-survey explorer for a botanical expedition, as if the ledger had been typed up in a tent. Parchment ground, typewriter labels in spaced capitals, a faded world map with one inked marker, and a survey record beside it: the specimen's name in copperplate script and a line-drawn plate. For archives, collections, travel logs and any data that has a place and a story.

## Colors

- **Canvas (#EDE6D3):** parchment, the page itself.
- **Surface (#E5DDC7):** record cards and boxes, one shade more handled.
- **Ink (#2B2620):** iron-gall brown-black; muted text is a faded sepia at 6:1.
- **Primary (#3B342A):** the inked marker, active tab rule and buttons.
- **Accent (#8A3A22):** a rust-red pencil for routes and the one figure that matters.

In the dark, the ledger turns to a lamp-lit night page: deep brown ground with parchment text.

## Typography

Pinyon Script for specimen names, and only there. Courier Prime for everything else: labels in spaced capitals, text in sentence case. Special Elite, a worn typewriter face, for big tallies and record numbers.

## Layout

A tab strip across the top, a strip of three tallies, then the map on the left and the survey record on the right. On small screens the record follows the map, and the tabs scroll sideways.

## Elevation & Depth

None. Everything is printed on the same sheet: hairline rules, boxed records and dashed dividers. No shadows.

## Shapes

Near square: 2px to 4px corners, like cut paper and stamped boxes. Markers are circles.

## Motion

Calm, like a pen moving across a map. Choosing a site draws a dashed rust route from the last one, the marker glides after it and rings slowly. The record swaps with a short fade and the plate draws itself line by line. Zoom eases the whole map in and out.

## Components

Upper-case typewriter tabs with an inked rule under the active one. Tally cells with a big typewriter numeral and a thin progress bar. A boxed site card on the map, round arrow buttons, square zoom buttons, and a record panel with tabs for overview, habitat and notes.

## Do's and Don'ts

- Do keep the script for names only.
- Do give every site real coordinates.
- Don't fill the map; continents are a faint tint with a hairline edge.
- Don't add colour beyond rust; this is ink on paper.
