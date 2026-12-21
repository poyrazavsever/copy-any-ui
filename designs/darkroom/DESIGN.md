---
version: alpha
name: Darkroom
description: A quiet charcoal photo-editing section where the picture is the only colour, with amber split handles, film preset chips, thin sliders and a live RGB histogram.
colors:
  canvas: "#121212"
  surface: "#1B1B1B"
  surface-soft: "#242424"
  ink: "#F2F1EE"
  ink-muted: "#A3A29D"
  primary: "#FFB020"
  on-primary: "#1F1500"
  accent: "#FFD27A"
  hairline: "#2C2C2B"
  error: "#FF6B5E"
  canvas-light: "#E9E7E3"
  card-light: "#F6F5F2"
  on-light: "#1A1A19"
  on-light-muted: "#5E5C57"
  hairline-light: "#D4D1CB"
  primary-light: "#9A5B00"
  on-primary-light: "#FFFFFF"
  error-light: "#B8352A"
typography:
  display-lg:
    fontFamily: Sora
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.02em
  body-md:
    fontFamily: Sora
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Sora
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Fragment Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 14px
  full: 9999px
spacing:
  sm: 8px
  md: 12px
  lg: 24px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  slow:
    duration: 640ms
    timingFunction: cubic-bezier(0.65, 0, 0.35, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 34px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 34px
    padding: 0 12px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 14px
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The grading screen of a photo editor. Charcoal chrome that stays out of the way so the picture is the only colour on screen: a landscape shown twice, flat on the left of an amber split line and graded on the right. Calm, precise and tool-like; nothing moves unless it reports something about the image.

## Colors

- **Canvas (#121212):** the editor chrome; in light mode a warm light grey (#E9E7E3).
- **Surface (#1B1B1B):** the side panel and the stage frame.
- **Ink (#F2F1EE):** labels and values; muted (#A3A29D) for units and captions.
- **Primary (#FFB020):** amber, for the split handle, slider thumbs, the selected preset ring and the Export button. Nothing else is amber. In light mode buttons and thumbs deepen to #9A5B00 so white text reads; the split handle stays bright amber over the photo.
- **Histogram:** red, green and blue channels at half opacity, blending where they overlap.

## Typography

Sora for labels and the file name, medium weight at small sizes. Fragment Mono for every number: exposure in EV, warmth, grain, the split position, file sizes.

## Layout

A slim top bar (file name, zoom, Export), then the stage on the left and a 17rem panel on the right: film presets as a two-column grid of chips, three sliders, then the histogram. On phones the stage comes first at 4:3 and the panel follows below it.

## Elevation & Depth

Flat. The stage sits in a 1px hairline frame; only the split handle's grip has a small dark shadow so it reads over bright skies.

## Shapes

10px corners on chips, buttons and the stage; round slider thumbs; the split handle is a 2px line with a 28px round grip.

## Motion

Calm and exact. The handle sweeps across once on arrival to show the before and the after. Presets crossfade the grade over 640ms while the histogram reshapes on the same curve. Sliders change the picture live. Clouds drift and the water shimmers slowly; the grain flickers when it is turned up. Export fills the button left to right, then lands on a check.

## Components

Split stage: two copies of the picture, a draggable handle (pointer and arrow keys) and Before / After labels that fade when the handle covers them. Preset chip: a tiny swatch graded by the preset and its name. Slider: thin track, amber fill and thumb, a mono value. Histogram: three overlapping channel curves.

## Do's and Don'ts

- Do keep amber for things you can grab or press.
- Do show every value in mono with its unit.
- Don't tint the chrome; colour belongs to the photo.
- Don't animate the picture itself beyond its own light: clouds, water, grain.
