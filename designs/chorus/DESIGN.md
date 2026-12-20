---
version: alpha
name: Chorus
description: Customer stories on pale stone, with a grid of greyscale portrait tiles, one tangerine highlight and a white quote card resting on the grid.
colors:
  canvas: "#ECEBE7"
  surface: "#F4F3F0"
  ink: "#1C1B19"
  ink-muted: "#5C5A54"
  primary: "#1C1B19"
  on-primary: "#FFFFFF"
  accent: "#F2994A"
  stone: "#DEDBD4"
  hairline: "#D6D3CC"
  error: "#B3261E"
  canvas-dark: "#141413"
  on-dark: "#EDEBE6"
  primary-dark: "#F4F2EE"
  on-primary-dark: "#1C1B19"
  error-dark: "#FF7A6E"
typography:
  display-lg:
    fontFamily: Familjen Grotesk
    fontSize: 32px
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: -0.015em
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Hanken Grotesk
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Red Hat Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 18px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 200ms
    timingFunction: ease
  base:
    duration: 520ms
    timingFunction: ease
  slow:
    duration: 760ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 36px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: 999px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 12px
    shadow: none
  input:
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 12px
  badge:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A testimonials section for a hiring product, built like a contact sheet. A two-line heading sits over a grid of portrait tiles in greyscale; a single white quote card rests on top of the grid; the tile of whoever is speaking turns tangerine. Restrained, editorial and human.

## Colors

- **Canvas (#ECEBE7):** pale stone, so the white card is the brightest thing on the page.
- **Stone (#DEDBD4):** the resting tile colour.
- **Accent (#F2994A):** tangerine, only on the speaking person's tile, their avatar and the company mark. One at a time.
- **Ink (#1C1B19):** text and the forward arrow. Muted text is a warm grey at 6:1.
- **Dark mode:** canvas goes to near-black and tiles to charcoal; the quote card stays light so it still reads as paper.

## Typography

Familjen Grotesk for the heading, medium weight and tight, its second line in muted ink. Hanken Grotesk for quotes and names. Red Hat Mono for the small "02 / 05" counter.

## Layout

Heading top-left, then a three-column grid on a slightly lighter panel. On wide screens the card takes the centre of the bottom row and overlaps the tile above it; on narrow screens the tiles stay three across and the card moves below them at full width.

## Elevation & Depth

The panel and tiles are flat. The quote card is the only raised thing, with one long soft shadow below it.

## Shapes

Tiles at 10px, the panel at 18px, round arrow buttons and a round avatar. Portraits are drawn as simple busts in four greys.

## Motion

Calm and editorial. Sections ease up into place in sequence. The highlight colour drifts from tile to tile over half a second, and the quote crossfades with a slight lift and a touch of blur. A thin tangerine bar under the card fills while the story plays, and pauses when the pointer rests on the grid.

## Components

Portrait tiles as buttons; a quote card with company, quote, avatar, name and role; a pair of round arrow buttons (outlined back, filled forward) with a mono counter.

## Do's and Don'ts

- Do keep portraits greyscale; colour belongs to the tile behind the speaker.
- Do write quotes with a specific number in them.
- Don't highlight more than one tile.
- Don't round the card more than the panel.
