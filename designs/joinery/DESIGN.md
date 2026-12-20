---
version: alpha
name: Joinery
description: A gallery-white furniture store with one sculptural object centre-stage, a geometric sans wordmark, a pale spec sheet and a single black button.
colors:
  canvas: "#FFFFFF"
  surface: "#F3F3F2"
  surface-soft: "#EBEBE9"
  ink: "#151515"
  ink-muted: "#6B6B6B"
  primary: "#161616"
  on-primary: "#FFFFFF"
  accent: "#6B4128"
  hairline: "#E4E4E2"
  error: "#B3261E"
  canvas-dark: "#121110"
  on-dark: "#EDEBE8"
  primary-dark: "#EDEBE8"
  on-primary-dark: "#121110"
  error-dark: "#FF7A6B"
typography:
  display-lg:
    fontFamily: Jost
    fontSize: 28px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.01em
  body-md:
    fontFamily: Jost
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Jost
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 14px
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
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 36px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
    shadow: none
    borderWidth: 0
  input:
    rounded: "{rounded.sm}"
    height: 36px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The product page of a small studio that carves furniture. Gallery white, a lowercase geometric wordmark, and one sculptural piece floating in the middle of the page with room around it. Views sit in a thin column on the left, the spec sheet in a pale grey card on the right. For shops, portfolios and catalogues where the object is the whole story.

## Colors

- **Canvas (#FFFFFF):** gallery white, so the wood carries the colour.
- **Surface (#F3F3F2):** the spec card and thumbnails, a breath of grey.
- **Ink (#151515):** near-black text; muted values are a mid grey at 4.8:1 on the card.
- **Primary (#161616):** the one black button.
- **Accent (#6B4128):** walnut, the colour of the product, never of the interface.

## Typography

Jost throughout: lowercase wordmark, small medium-weight nav and labels, regular text. DM Mono for dimensions, weights and prices so numbers line up.

## Layout

Three zones: a narrow column of view thumbnails on the left, the object centre-stage with its name and one line underneath, and a spec card on the right. On small screens the object comes first, thumbnails become a row, and the spec card follows.

## Elevation & Depth

Flat. The object casts a soft floor shadow; the interface casts none. Cards are tinted, not bordered.

## Shapes

Soft rectangles: 6px on buttons and pills, 10px on thumbnails, 14px on the spec card.

## Motion

Calm and slow. The piece floats a few pixels up and down, its shadow breathing with it. Changing finish crossfades the wood; the detail view eases in like a camera moving closer. Spec values swap with a short fade.

## Components

A pill-shaped back link, a thumbnail strip with a dark ring on the selected view, a spec card of label and value rows split by hairlines, and a black "Request information" button with a separate square arrow.

## Do's and Don'ts

- Do leave generous white space around the object.
- Do keep labels left and values right in the spec card.
- Don't add colour to the interface; let the material be the colour.
- Don't put borders on cards; use the grey tint.
