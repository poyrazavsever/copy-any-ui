---
version: alpha
name: Gauge
description: Pixel-retro instruments on soft grey modules, with dot-matrix numerals, thin analogue dials and a single red indicator.
colors:
  canvas: "#D5D9D2"
  surface: "#EEF0EB"
  surface-soft: "#E3E6E0"
  ink: "#191C17"
  ink-muted: "#555E52"
  primary: "#232A22"
  on-primary: "#F1F3EE"
  accent: "#E2261A"
  sage: "#818D60"
  hairline: "#C6CBC2"
  error: "#A8140A"
  canvas-dark: "#121411"
  on-dark: "#E4E7E0"
  primary-dark: "#DCE1D5"
  on-primary-dark: "#151813"
  error-dark: "#FF6E60"
typography:
  display-lg:
    fontFamily: Doto
    fontSize: 64px
    fontWeight: 900
    lineHeight: 1
  body-md:
    fontFamily: Space Grotesk
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Space Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 16px
  lg: 26px
spacing:
  sm: 8px
  md: 14px
  lg: 24px
motion:
  fast:
    duration: 120ms
    timingFunction: steps(3, end)
  base:
    duration: 260ms
    timingFunction: cubic-bezier(0.3, 0, 0.2, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.3, 0, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 18px
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 18px
    shadow: 0 1px 0 rgba(255,255,255,0.7) inset, 0 1px 2px rgba(25,28,23,0.08)
    borderWidth: 0
  input:
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A pocket instrument rendered as an app. Soft grey modules sit on a slightly darker grey, like the face plates of a well-made device. The one number that matters on each module is set in dot-matrix type; everything around it is thin and quiet: hairline dials, tick marks, small labels. One red pip marks what is live. For dashboards and trackers that want to feel like hardware, without skeuomorphic gloss.

## Colors

- **Canvas (#D5D9D2):** a cool grey with a hint of green, the device body.
- **Surface (#EEF0EB):** module face plates, a step lighter.
- **Ink (#191C17):** near-black with a green cast, for numerals and text; muted text is a grey-green.
- **Primary (#232A22):** dark buttons, like rubber keys.
- **Accent (#E2261A):** signal red, used once per module at most: the needle, the live pip.
- **Sage (#818D60):** secondary fills in charts and gauges.

## Typography

Doto, a dot-matrix face, for the main reading on each module and nowhere else. Space Grotesk for labels and text, small and calm. Space Mono for tick labels and logs.

## Layout

A grid of modules of different sizes, like the faces on an instrument panel. Each module has one job.

## Elevation & Depth

Modules are lifted by a fine light edge on top and a faint shadow below: pressed metal, not floating cards. No large shadows.

## Shapes

Round modules (26px), round keys (16px). Dials are true circles with hairline ticks.

## Motion

Readings tick into place the way a segmented display updates: short and stepped. Needles sweep smoothly.

## Components

Dark keys for actions, light keys for secondary ones. Toggles look like small hardware switches with a red pip when on.

## Do's and Don'ts

- Do keep red for one thing per module.
- Do set only the main reading in dot-matrix.
- Don't use dot-matrix for body text or labels; it stops being readable.
