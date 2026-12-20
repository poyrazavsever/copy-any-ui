---
version: alpha
name: Voltage
description: A near-black chart showcase with one electric lime, flat chart cards, bars that grow, funnels that sweep in stage by stage and radars that draw their own outline.
colors:
  canvas: "#0B0C0A"
  surface: "#121410"
  surface-soft: "#1A1D17"
  ink: "#EDEFE8"
  ink-muted: "#9DA294"
  primary: "#C6F432"
  on-primary: "#141A00"
  accent: "#4C7DFF"
  violet: "#9B6BFF"
  signal: "#FF5C5C"
  hairline: "#262A22"
  error: "#FF6B5E"
  canvas-light: "#F5F6F1"
  card-light: "#FFFFFF"
  on-light: "#121410"
  primary-light: "#4F6A00"
  on-primary-light: "#FFFFFF"
  error-light: "#C02A1E"
typography:
  display-lg:
    fontFamily: Funnel Display
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.03em
  body-md:
    fontFamily: Funnel Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Funnel Sans
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Azeret Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 8px
  md: 12px
  lg: 18px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 160ms
    timingFunction: ease-out
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 700ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 40px
    padding: 0 20px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: 999px
    height: 40px
    padding: 0 20px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    borderWidth: 1px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: 999px
    padding: 4px 12px
  badge:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    padding: 2px 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The chart page of a data product, set at night. A near-black canvas, a centred headline, two pill buttons, then a grid of flat chart cards that each show one chart, its headline number and a short note on what the component does. One electric lime carries the data; everything else is greys. For analytics products, chart libraries and reporting tools that want the numbers to be the brightest thing on screen.

## Colors

- **Canvas (#0B0C0A):** near-black with a green cast, so the lime sits on it without vibrating.
- **Surface (#121410):** chart cards, one small step up from the canvas; a 1px hairline does the separating.
- **Ink (#EDEFE8) and ink-muted (#9DA294):** off-white for numbers, a readable grey for labels and notes.
- **Primary (#C6F432):** electric lime for the main series, the primary button and delta chips. Always with near-black text on top.
- **Series colours:** blue (#4C7DFF), violet (#9B6BFF) and signal red (#FF5C5C) follow the lime in stacked or staged charts, in that order.
- **Light mode:** a pale grey-white canvas with white cards. Lime stays a fill; where it would be a line or text it darkens to an olive (#6E8F00) so it stays legible.

## Typography

Funnel Display for the headline and every big number: compact, slightly technical, set tight. Funnel Sans for labels and notes. Azeret Mono for axis labels, ranges, values in tooltips and anything tabular. Numbers always use tabular figures.

## Layout

A centred hero (pill eyebrow, two-line headline, one paragraph, two buttons), then a toolbar row with a range switch, then a two-column grid of chart cards. Each card is a header (label, big number, delta chip, range chip), the chart, and a footer with the chart's name and one sentence. On narrow screens the grid becomes one column and the headline drops to 30px.

## Elevation & Depth

Flat. Cards are separated by a hairline border and a one-step lighter surface, never by shadow. Only the tooltip floats, with a small shadow.

## Shapes

Pills for buttons, chips and deltas. Cards at 18px. Bars have 5px corners and sit on a faint full-height track. Radars are hexagons with three inner rings.

## Motion

Lively and data-led. On load, and every time the range changes, the charts replay: bars grow up from the baseline with a 35ms stagger, funnel stages sweep in from the left one after another, radar shapes draw their outline while the fill scales out from the centre. Tooltips pop in over 160ms. Numbers swap with a short slide. With reduced motion everything appears in place.

## Components

- **Range switch:** a pill group of 7d / 30d / 90d; the active one is inverted.
- **Chart card:** header, chart, footer with name and note; hovering a funnel stage or a bar dims the rest.
- **Tooltip:** small popover above the hovered bar with a mono value and the period.
- **Delta chip:** lime pill with mono text.

## Do's and Don'ts

- Do keep lime for the main series and the primary action only.
- Do give every mark a hover and a keyboard focus state with its value.
- Do replay the chart animation when the data changes, not on every hover.
- Don't put lime text on a light background; use the olive.
- Don't add glows, gradients or 3D to charts.
