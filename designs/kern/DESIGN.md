---
version: alpha
name: Kern
description: A type-engineering look on near-black, with a fine pixel grid, thin red metric guides, mono readouts in the corners and very large white grotesk type.
colors:
  canvas: "#0A0A0A"
  surface: "#121212"
  surface-soft: "#1A1A1A"
  ink: "#F5F5F4"
  ink-muted: "#8A8A87"
  primary: "#FF3B2F"
  on-primary: "#FFFFFF"
  accent: "#FF3B2F"
  hairline: "#262626"
  error: "#FF6B5E"
  canvas-light: "#F4F4F2"
  on-light: "#0F0F0F"
  primary-light: "#D7261C"
  on-primary-light: "#FFFFFF"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 96px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -0.045em
  body-md:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.04em
  code:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 2px
  md: 4px
  lg: 6px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 90ms
    timingFunction: steps(3, end)
  base:
    duration: 240ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  slow:
    duration: 1100ms
    timingFunction: linear
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A type lab at night. Near-black, a faint 8px grid like a raster, very large white grotesk letters, and thin red guide lines for baseline, x-height and cap height. Small mono readouts sit in the corners like an instrument. For tools about fonts, rendering, graphics or anything measured to the pixel.

## Colors

- **Canvas (#0A0A0A):** near-black, neutral, never blue.
- **Surface (#121212):** panels, barely lifted from the canvas.
- **Ink (#F5F5F4):** off-white for headlines; muted grey for readouts and captions.
- **Primary (#FF3B2F):** signal red. The only accent: guides, the scan line, the cursor, the one primary button.

## Typography

Geist at display sizes, medium weight, tight tracking, set very large. Geist Mono for every readout, coordinate and label, small and slightly spaced.

## Layout

One headline, left-aligned, taking most of the width. Metadata in the four corners, a short line of copy and two buttons under the headline. Everything aligns to the 8px grid.

## Elevation & Depth

Flat. Depth comes from layers of hairlines: the grey grid under, red guides over, white type on top. No shadows, no glows.

## Shapes

Near square: 2px on buttons, 6px at most on panels. Lines are 1px.

## Motion

Precise and mechanical. Letters render left to right behind a red scan line, passing through a coarse pixel state in hard steps before they resolve. Guides draw across, counters tick. Stepped timing for rendering, short sharp eases for UI.

## Components

Red primary button with a mono label; outlined secondary button in the same height. Toggle chips in mono for view options. Crosshair cursor with a live readout.

## Do's and Don'ts

- Do keep red for lines, cursors and the one action that matters.
- Do set every number in the mono face.
- Don't add gradients, glows or rounded cards; this is a measuring tool.
