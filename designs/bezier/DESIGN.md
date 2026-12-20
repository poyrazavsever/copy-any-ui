---
version: alpha
name: Bezier
description: A vector tool's own construction lines as a style. White paper, pale grey fills, hairline outlines with anchors and handles left showing, and one selection blue.
colors:
  canvas: "#FFFFFF"
  surface: "#F7F7F6"
  surface-soft: "#EFEFEE"
  ink: "#17171A"
  ink-muted: "#66666D"
  primary: "#17171A"
  on-primary: "#FFFFFF"
  accent: "#2F6BFF"
  hairline: "#E4E4E2"
  error: "#C8322B"
  canvas-dark: "#111113"
  on-dark: "#EDEDEF"
  primary-dark: "#EDEDEF"
  on-primary-dark: "#111113"
  error-dark: "#FF7B70"
typography:
  display-lg:
    fontFamily: Urbanist
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.01em
  body-md:
    fontFamily: Urbanist
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Urbanist
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Red Hat Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.04em
rounded:
  sm: 6px
  md: 10px
  lg: 16px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 150ms
    timingFunction: ease-out
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.45, 0, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: 999px
    height: 40px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: 999px
  card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: none
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  input:
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 12px
  badge:
    rounded: 999px
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The inside of a vector editor, turned into a page. Shapes are shown the way a designer sees them while working: a pale grey fill, a hairline outline, square anchors and round handle tips on thin lines. Almost everything is black and white; the only colour is the selection blue on the point you are holding. Built for tool makers, design platforms and any product that wants its error and empty states to feel made, not apologised for.

## Colors

- **Canvas (#FFFFFF):** plain white paper; near-black #111113 in dark mode.
- **Surface (#F7F7F6):** a barely-there grey for fills and panels.
- **Ink (#17171A):** text and outlines; muted text #66666D stays above 4.5:1.
- **Primary (#17171A):** near-black for the rare solid control; most buttons are soft grey pills.
- **Accent (#2F6BFF):** selection blue, only on the active anchor or a focused field.

## Typography

Urbanist for headings and body: geometric, round, quietly technical. Red Hat Mono, small and lightly tracked, for coordinates, paths and status codes, the way an inspector panel shows them.

## Layout

Centred and sparse. One drawing in the middle, a short mono line under it, a heading, two sentences and a pair of pill buttons. Generous white space on every side; the drawing scales with the frame and never crops.

## Elevation & Depth

None. No shadows, no gradients. Depth comes from the fill sitting under a hairline, and the handles sitting on top of both.

## Shapes

Shapes in drawings are true curves with visible construction. Controls are full pills; panels are 16px rounded with a 1px hairline. Anchors are 7px squares, handle tips 7px circles.

## Motion

Calm and precise. Outlines draw themselves along their length, the fill fades in after, then anchors pop in one by one. Idle handles rock a few degrees on a slow sine, which really bends the curve. Dragging is direct, with no easing; a reset glides every point home.

## Components

Soft grey pill for the main action with a leading arrow; an outlined pill beside it. A mono readout of the held point's x and y. Text-only reset with an icon, disabled until something moves.

## Do's and Don'ts

- Do show the construction: anchors, handles and outlines are the decoration.
- Do keep blue for selection only.
- Don't fill shapes with colour or add shadows; grey fill and hairline are enough.
- Don't animate handles so much that the shape looks broken; a few degrees reads as alive.
