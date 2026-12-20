---
version: alpha
name: Tidepool
description: A dark bento interface of teal tiles with cyan and green charts and one big number per tile; light mode turns the page ice blue.
colors:
  canvas: "#081114"
  surface: "#12252A"
  surface-soft: "#1A3036"
  ink: "#E8F4F8"
  ink-muted: "#8FAAB5"
  primary: "#55D8FC"
  on-primary: "#06181D"
  accent: "#3FCBEF"
  hairline: "#1E363C"
  error: "#FF8A80"
  canvas-light: "#D6EAF5"
  card-light: "#EDF6FB"
  on-light: "#0B1517"
  primary-light: "#0E1D21"
  on-primary-light: "#E8F4F8"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Inter Tight
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: -0.03em
  body-md:
    fontFamily: Inter Tight
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Inter Tight
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 10px
  md: 14px
  lg: 22px
spacing:
  sm: 8px
  md: 12px
  lg: 20px
motion:
  fast:
    duration: 120ms
    timingFunction: ease-out
  base:
    duration: 220ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 420ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: 999px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 18px
    shadow: none
    borderWidth: 0
  input:
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 14px
  badge:
    rounded: 999px
    padding: 2px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

Tiles first. Everything that matters sits on a tile: a title with an arrow, one big number, a small chart underneath. Tiles butt up against each other with narrow gutters, like a bento box. For dashboards where every number earns its own square.

## Colors

- **Canvas (#081114):** a near-black teal, the page between the tiles. In light mode it turns ice blue (#D6EAF5).
- **Surface (#12252A):** the tiles, a shade lighter than the page.
- **Ink (#E8F4F8):** near-white text; muted text is a grey teal.
- **Primary (#55D8FC):** cyan, for buttons, progress and the active bar.
- **Green:** a second chart colour for gains and good days.

## Typography

Inter Tight throughout: semibold, tight numbers in the tiles, plain body text elsewhere. JetBrains Mono for small figures under charts.

## Layout

A grid of tiles in one, two and three spans with 12px gutters. Each tile has the same anatomy: title and arrow at the top, the number, then the chart filling the bottom.

## Elevation & Depth

None. Tiles are a shade lighter than the page; no shadows, no borders.

## Shapes

Soft 22px corners on tiles, 14px on controls, full pills on buttons.

## Motion

Quick and smooth. Charts draw in from the left and numbers settle; tiles stay put.

## Components

Cyan pill buttons with dark text. Tiles are the cards. Charts use cyan first, then green.

## Do's and Don'ts

- Do give each tile one number and one chart.
- Do keep the gutters narrow and even.
- Don't add borders or shadows to the tiles; the step in shade is enough.
