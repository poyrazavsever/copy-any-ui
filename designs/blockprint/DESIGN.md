---
version: alpha
name: Blockprint
description: A neobrutalist interface on warm grey paper, with thick black outlines, hard shadows, flat colour blocks and big serif numbers.
colors:
  canvas: "#F1EFEA"
  surface: "#FFFFFF"
  surface-soft: "#E6E3DC"
  ink: "#111111"
  ink-muted: "#55524C"
  primary: "#111111"
  on-primary: "#FFFFFF"
  accent: "#1E7A68"
  hairline: "#111111"
  error: "#C2352B"
  canvas-dark: "#161514"
  on-dark: "#F1EFEA"
  primary-dark: "#F1EFEA"
  on-primary-dark: "#111111"
  error-dark: "#FF8A80"
typography:
  display-lg:
    fontFamily: DM Serif Display
    fontSize: 48px
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: -0.01em
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: IBM Plex Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.06em
  code:
    fontFamily: IBM Plex Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 0px
  md: 0px
  lg: 0px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 80ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  base:
    duration: 140ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  slow:
    duration: 260ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 0px
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
    shadow: 3px 3px 0 var(--foreground)
    borderWidth: 2px
    borderColor: var(--foreground)
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: 0px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: 0px
    padding: 20px
    shadow: 5px 5px 0 var(--foreground)
    borderWidth: 2px
    borderColor: var(--foreground)
  input:
    rounded: 0px
    height: 40px
    padding: 0 12px
    borderWidth: 2px
    borderColor: var(--foreground)
  badge:
    rounded: 0px
    padding: 1px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Loud, honest and a little bit print shop. Every box has a thick black outline and a hard shadow that sits straight down and to the right, like a block cut from paper. Colour comes in flat blocks, never gradients. For dashboards that want character without going soft.

## Colors

- **Canvas (#F1EFEA):** warm grey paper behind everything; cards are white.
- **Ink (#111111):** near-black for text, outlines and shadows alike.
- **Primary (#111111):** black buttons with white text.
- **Accent (#1E7A68):** a deep teal for a header block or a positive number.
- **Blocks:** mustard, mint, sky and salmon fill whole cards, one colour per card. They carry no text colour of their own; text on them stays black.

## Typography

DM Serif Display for the big numbers and headlines, sometimes in italic. IBM Plex Sans for reading. IBM Plex Mono, small and upper-case, for labels, tags and tickers.

## Layout

A grid of blocks with clear gutters, so every shadow has room. Line things up; let a big number own each block.

## Elevation & Depth

Flat and graphic. Depth is a solid offset shadow in the ink colour, 3px on buttons and 5px on cards, never blurred. Pressing a button pushes it into its shadow.

## Shapes

Square corners everywhere. Outlines are 2px.

## Motion

Snappy and mechanical. Short, decisive, linear-feeling moves that stop dead; a pressed block drops onto its shadow and comes straight back.

## Components

Black buttons with white mono labels, outlined and shadowed. Cards are white or a flat colour block, always outlined. Tags are small black boxes with mono text.

## Do's and Don'ts

- Do keep text black on the colour blocks; white on mustard or mint isn't readable.
- Do use one block colour per card.
- Don't round the corners or blur the shadows; that's a different design.
