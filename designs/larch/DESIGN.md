---
version: alpha
name: Larch
description: A pale, airy pricing page that floats over a drawn landscape of sky, hills and grass, with grey two-tone headlines, hairline plan columns and a blueprint grid underneath.
colors:
  canvas: "#F3F4F0"
  surface: "#FFFFFF"
  surface-soft: "#E9EBE5"
  ink: "#1C2320"
  ink-muted: "#5C6661"
  primary: "#1F2A25"
  on-primary: "#F6F8F5"
  accent: "#3F63D4"
  blueprint: "#DCE5F8"
  sky: "#9DBEDF"
  meadow: "#7D9A5E"
  hairline: "#DFE2DB"
  error: "#B3261E"
  canvas-dark: "#111613"
  on-dark: "#E5EBE6"
  primary-dark: "#DDE8E0"
  on-primary-dark: "#121815"
  error-dark: "#FF8A80"
typography:
  display-lg:
    fontFamily: Familjen Grotesk
    fontSize: 38px
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: -0.015em
  body-md:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Spline Sans Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 16px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 150ms
    timingFunction: ease-out
  base:
    duration: 280ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 22px
    shadow: 0 24px 60px rgba(28,35,32,0.18)
  plan-column:
    backgroundColor: "{colors.surface}"
    padding: 22px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  segmented:
    backgroundColor: "{colors.surface-soft}"
    rounded: "{rounded.sm}"
    padding: 3px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Pricing for a small studio notes tool, laid out like a sheet of good paper set down in a field. The page is pale and plain in itself; the drama comes from the landscape around it, drawn entirely with gradients: a soft sky with slow clouds, layered hills, a strip of sea and grass in the foreground. Plans sit in hairline columns over a pale blueprint grid.

## Colors

- **Canvas (#F3F4F0):** a faintly green off-white for the sheet. In dark mode the sheet turns to a pine near-black and the landscape to dusk.
- **Surface (#FFFFFF):** plan columns.
- **Ink (#1C2320):** headings and prices; muted text is a grey-green.
- **Primary (#1F2A25):** the one filled button, on the recommended plan.
- **Accent (#3F63D4):** blueprint blue, used only for the grid under the plans and the checkmarks.
- **Sky, meadow:** landscape colours, never used inside the sheet.

## Typography

Familjen Grotesk at medium weight for headlines and prices, set large with a two-tone line: the first in ink, the second in muted grey. Public Sans for everything else. Spline Sans Mono for billing footnotes.

## Layout

One sheet centred over the landscape, with a nav row, a two-column header (headline left, short copy and the billing toggle right) and three equal plan columns divided by hairlines. On narrow screens the sheet fills the width, the header stacks and the plans stack.

## Elevation & Depth

The sheet floats: one long, soft shadow against the landscape. Inside, everything is flat with 1px hairlines.

## Shapes

Gentle 16px corners on the sheet, 6px on buttons and the segmented toggle, square plan columns.

## Motion

Prices roll vertically when billing changes; the toggle's thumb slides. Plan columns rise in one after another on load. Clouds drift a few pixels, slowly, forever.

## Components

Segmented Monthly / Yearly toggle with a sliding thumb. Plan columns: name, price, one line of copy, a button, then a checklist. A small dark badge marks the recommended plan.

## Do's and Don'ts

- Do keep the landscape behind the sheet; never put text directly on it.
- Do write the yearly saving as a figure, not a percentage only.
- Don't add colour inside the sheet beyond the blueprint blue.
- Don't use photos; the landscape is drawn.
