---
version: alpha
name: Splitflap
description: A departure board at midnight. Pure black, white dot-matrix characters that scramble into place, one amber signal for the row that matters.
colors:
  canvas: "#0A0A09"
  surface: "#121211"
  surface-soft: "#1A1A18"
  ink: "#F2F1EC"
  ink-muted: "#9C9B95"
  primary: "#F2F1EC"
  on-primary: "#0A0A09"
  accent: "#FFB224"
  hairline: "#262624"
  error: "#FF7A66"
  canvas-light: "#ECEBE6"
  card-light: "#E4E3DD"
  on-light: "#121211"
  primary-light: "#121211"
  on-primary-light: "#F5F4EF"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Familjen Grotesk
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: -0.02em
  body-md:
    fontFamily: Familjen Grotesk
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Familjen Grotesk
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.02em
  code:
    fontFamily: Martian Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 12px
  lg: 20px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 90ms
    timingFunction: steps(2, end)
  base:
    duration: 220ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 480ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 14px
  badge:
    rounded: "{rounded.lg}"
    padding: 3px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A station departure board, read at night. Everything is black and white: characters are built from round dots on a 5 by 7 grid, the cells that hold nothing still show their dim, unlit dots, and a single amber colour marks the one row you should act on. For products that deal in time, places and schedules, and want to feel precise rather than friendly.

## Colors

- **Canvas (#0A0A09):** near-pure black, like an unlit board.
- **Surface (#121211):** the board itself, one step up; kept close to the canvas so it reads as the same object.
- **Ink (#F2F1EC):** warm white, for lit dots and headings. Muted text is a mid grey that still clears 4.5:1.
- **Primary (#F2F1EC):** the main button is simply white on black; in light mode it inverts to black on paper.
- **Accent (#FFB224):** signal amber, only for live or best rows and the live indicator. Never for decoration.
- **Unlit dots:** ink at about 9% opacity, so the grid is always visible but never competes.

## Typography

Familjen Grotesk for headings and text: a tight grotesk with a slightly mechanical rhythm. Martian Mono for small technical captions such as offsets and dates. The big readouts are not type at all: they are drawn dot by dot on a 5 by 7 matrix.

## Layout

A short headline and call to action sit above one wide board. The board is a strict grid: a five-cell time column, one empty cell, then a fixed number of text cells that always run to the right edge, filled or not. On narrow screens the board keeps its grid but shows fewer text cells, with shorter names.

## Elevation & Depth

Flat. The board is a rounded black panel on a 1px hairline. Depth comes only from the contrast between lit and unlit dots.

## Shapes

Round dots, pill tabs and pill buttons; the board itself uses a 20px radius. No sharp corners anywhere except the matrix grid.

## Motion

Mechanical and quick. When a value changes, its characters scramble through random glyphs and settle one by one from left to right, like flaps on a real board. The colon between hours and minutes blinks every second. Tabs slide a pill behind the active label.

## Components

Pill tab bars in a dark capsule; white pill primary buttons; outline pill secondary buttons with a visible border. Footer chips carry the selected city and the date in mono.

## Do's and Don'ts

- Do draw readouts as dots; never fake the matrix with a dotted font at body sizes.
- Do let unlit cells fill each row to the same length.
- Do keep amber for one row at a time.
- Don't add gradients or glows to lit dots; brightness alone is enough.
