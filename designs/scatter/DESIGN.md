---
version: alpha
name: Scatter
description: A photo-print gallery in near-black and bone, with white-bordered square prints hung on a curved wall, a high-contrast serif and a wide mono.
colors:
  canvas: "#101011"
  surface: "#19191A"
  ink: "#EEECE7"
  ink-muted: "#A3A09A"
  primary: "#EEECE7"
  on-primary: "#101011"
  accent: "#E2B44B"
  print-border: "#FAF8F4"
  hairline: "#2A2A2B"
  error: "#FF7A66"
  canvas-light: "#ECEAE5"
  on-light: "#1A1917"
  primary-light: "#1A1917"
  on-primary-light: "#F7F6F2"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Gloock
    fontSize: 38px
    fontWeight: 400
    lineHeight: 1.05
  body-md:
    fontFamily: Schibsted Grotesk
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Schibsted Grotesk
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Martian Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.04em
rounded:
  sm: 2px
  md: 8px
  lg: 999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 220ms
    timingFunction: ease-out
  base:
    duration: 520ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.65, 0, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
    height: 40px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 16px
  print:
    backgroundColor: "{colors.print-border}"
    rounded: "{rounded.sm}"
    padding: 6px
  input:
    rounded: "{rounded.lg}"
    height: 40px
    padding: 0 16px
  badge:
    rounded: "{rounded.lg}"
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A darkroom wall. Dozens of small square prints with white borders hang slightly askew on the inside of a sphere, so the middle sits back and the edges lean towards you, and the corners fall away into a soft vignette. The interface stays out of the way: one serif headline, a mono line and a pill switch. For photo, print, portfolio and archive products where the pictures are the product.

## Colors

- **Canvas (#101011):** near-black, the wall in a dim room; light mode is a warm bone grey (#ECEAE5).
- **Ink (#EEECE7):** bone white; muted text is a warm grey that stays above 4.5:1.
- **Primary (#EEECE7):** the same bone, so the order button reads like a print; it turns near-black in light mode.
- **Print border (#FAF8F4):** paper white, dimmed a little in dark mode so it doesn't glare.
- Colour comes from the prints themselves, never the chrome.

## Typography

Gloock for headlines and captions: a high-contrast serif with a printed feel. Schibsted Grotesk for body text and buttons. Martian Mono, small and upper case, for frame numbers, dates and eyebrows.

## Layout

Full-bleed wall with the headline in the top-left corner and controls centred at the bottom, each on a soft scrim. Prints sit on a six-by-five lattice bent around a sphere; in grid mode the same thirty fall flat into rows.

## Elevation & Depth

Real depth: CSS perspective and a curved wall. Each print has a short contact shadow and a longer soft one. A lifted print floats above a dimmed, slightly blurred wall.

## Shapes

Square prints with 2px corners and a 6px white border; everything you press is a pill.

## Motion

Calm and slow. The wall drifts left and right over eighteen seconds, eases towards the pointer, and prints fade up one after another on load. Switching to grid flattens the sphere with a staggered, eased move; a clicked print grows from its tilt to the centre with its caption.

## Components

Print, lifted print with caption and previous/next, a pill layout switch with a sliding thumb, and a pill order button.

## Do's and Don'ts

- Do keep prints small and many; the wall is the image.
- Do vary rotation by a few degrees only.
- Don't add colour to buttons or text; let the prints carry it.
