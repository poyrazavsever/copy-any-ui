---
version: alpha
name: Marginalia
description: A dark, grain-textured hero with a bookish serif headline, one word in warm ember orange, and small source nodes wired to the text by thin drawn lines.
colors:
  canvas: "#0E0D0C"
  surface: "#161412"
  surface-soft: "#1E1B18"
  ink: "#EEE9E1"
  ink-muted: "#A59D92"
  primary: "#F3EFE8"
  on-primary: "#141210"
  accent: "#E2895A"
  hairline: "#2A2622"
  error: "#FF7B6B"
  canvas-light: "#F3EEE6"
  on-light: "#1B1815"
  primary-light: "#1B1815"
  on-primary-light: "#F6F2EB"
  error-light: "#B42318"
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 52px
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: -0.02em
  body-md:
    fontFamily: Instrument Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Instrument Sans
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.06em
rounded:
  sm: 6px
  md: 10px
  lg: 12px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 180ms
    timingFunction: ease-out
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 14px
    typography: "{typography.code}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A launch page for a quiet, serious tool. Near-black with a fine film grain, a book-like serif headline in the middle, and one word lifted out in ember orange the way a reader underlines a margin note. Small round nodes for the places your work lives (mail, calendar, calls, chat) sit at the edges and are wired to the headline with hairlines, so the page explains the product before you read it. For pre-launch heroes, waitlists and products that collect scattered things into one place.

## Colors

- **Canvas (#0E0D0C):** warm near-black with grain, never flat #000.
- **Surface (#161412):** step cards and the email field, barely lifted.
- **Ink (#EEE9E1):** off-white with a paper tint; muted text is a warm grey that still reads at 4.5:1.
- **Primary (#F3EFE8):** the white pill button. In light mode it flips to ink.
- **Accent (#E2895A):** ember orange, for the one highlighted word, the travelling pulses and a hovered wire. Nothing else.

## Typography

Newsreader for the headline and step titles: a text serif with a long, literary rhythm. Instrument Sans for paragraphs and the nav. DM Mono, small, upper-case and spaced, for the eyebrow, step numbers, the button and the fine print under the form.

## Layout

A centred column: eyebrow, headline, two-line paragraph, a single email field with the button inside it, one line of fine print. Source nodes hang off both sides at irregular heights. Three step cards sit in a row along the bottom, each with an icon, a mono step number, a serif title and two lines of text. On narrow screens the nodes collapse into a short row above the eyebrow and the wires disappear; the cards stack.

## Elevation & Depth

Flat and dark. Depth comes from grain, a soft vignette and a fading dot screen under the cards, not from shadows. Cards and nodes use a 1px warm hairline.

## Shapes

Small radii: 6px on the button, 10px on the field, 12px on cards. Nodes are full circles.

## Motion

Calm and slow, like ink spreading. The wires draw themselves from each node to the headline, then single pulses of orange travel along them on staggered loops. Nodes drift a few pixels and settle. The headline rises in with a short blur. Hovering a node lights its wire.

## Components

White pill button tucked inside a dark email field. Round source nodes with a single line glyph. Step cards with a hairline border, mono step number and serif title.

## Do's and Don'ts

- Do highlight exactly one word of the headline in orange.
- Do keep the wires hairline-thin and the pulses short.
- Don't use real product logos in the nodes; use plain glyphs.
- Don't add glows or gradients behind the headline; let the grain do the work.
