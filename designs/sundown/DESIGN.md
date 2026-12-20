---
version: alpha
name: Sundown
description: An 80s automotive interface in warm near-black and sand, with burnt-orange accents, wide geometric type and thin pinstripes.
colors:
  canvas: "#0D0906"
  surface: "#18110B"
  surface-soft: "#221911"
  ink: "#EFE3CF"
  ink-muted: "#A8937A"
  primary: "#E07A2E"
  on-primary: "#160B04"
  accent: "#CEA25F"
  hairline: "#30241A"
  error: "#FF7A62"
  canvas-light: "#F3EADB"
  on-light: "#1E140C"
  primary-light: "#A8470F"
  on-primary-light: "#FFFFFF"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Michroma
    fontSize: 34px
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: 0.02em
  body-md:
    fontFamily: Barlow
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Barlow
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.08em
  code:
    fontFamily: Share Tech Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 4px
  md: 8px
  lg: 14px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 160ms
    timingFunction: ease-out
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  slow:
    duration: 640ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 42px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 22px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.sm}"
    height: 42px
    padding: 0 14px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A dashboard from 1986, redrawn today. Warm near-black like a car interior at dusk, sand-coloured type, burnt orange for anything live, and wide geometric headings. Thin parallel pinstripes stand in for decoration. For apps that want warmth and nostalgia without neon.

## Colors

- **Canvas (#0D0906):** warm near-black, like leather in low light.
- **Surface (#18110B):** panels, a shade warmer.
- **Ink (#EFE3CF):** sand-coloured text; muted text is a dusty tan.
- **Primary (#E07A2E):** burnt orange, for buttons, gauges and the reading that matters.
- **Accent (#CEA25F):** brass, for secondary lines and pinstripes.

## Typography

Michroma for headings and big readouts: wide, geometric, a little spaced out. Barlow for everything you read. Share Tech Mono for numbers on gauges and trip logs, like an old LCD.

## Layout

Wide and horizontal, like a dashboard. Readouts in a row, labels small and spaced above them.

## Elevation & Depth

Flat. Panels sit on a 1px warm hairline. Three thin pinstripes, orange to brass, mark a section or a hero; no shadows, no glows.

## Shapes

Mostly square: 4px on controls, 14px on panels.

## Motion

Calm and unhurried, like a needle settling on a gauge. Long eases, no snap.

## Components

Burnt-orange buttons with dark, spaced, upper-case labels. Panels with a hairline. Gauges as thin arcs and segmented bars.

## Do's and Don'ts

- Do use the pinstripes sparingly: once per screen.
- Do set numbers in the mono face.
- Don't add neon, chrome or glows; this is the warm side of the 80s.
