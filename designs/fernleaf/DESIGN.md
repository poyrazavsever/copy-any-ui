---
version: alpha
name: Fernleaf
description: A plain desktop settings window floating over layered fern fronds. White panel, grey controls, coral for the app's own touches, and a backdrop that sways.
colors:
  canvas: "#F6F6F3"
  surface: "#FFFFFF"
  surface-soft: "#EDEDEA"
  ink: "#1D1F1C"
  ink-muted: "#62665F"
  primary: "#C44A3C"
  on-primary: "#FFFFFF"
  accent: "#2F663A"
  hairline: "#E5E5E1"
  error: "#B3261E"
  canvas-dark: "#171A17"
  on-dark: "#E9ECE6"
  primary-dark: "#F08A7E"
  on-primary-dark: "#1E0F0C"
  error-dark: "#FF8A80"
typography:
  display-lg:
    fontFamily: Onest
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.15
  body-md:
    fontFamily: Onest
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Onest
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 7px
  md: 10px
  lg: 14px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 150ms
    timingFunction: ease-out
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.5, 1)
  slow:
    duration: 500ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.5, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 12px
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: 0 30px 80px -20px rgba(0,0,0,0.6)
    borderWidth: 0
  input:
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 12px
  badge:
    rounded: 4px
    padding: 0 4px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A native-feeling preferences window for a small notes app, shown the way a product site would: floating over a dense bed of ferns. The window is ordinary on purpose, with traffic lights, bold row labels on the left and standard controls on the right. The greenery behind it does the selling. Good for indie Mac apps, utilities and anything that wants to look at home on a desktop.

## Colors

- **Canvas (#F6F6F3):** off-white behind content; the window itself is white #FFFFFF.
- **Ink (#1D1F1C):** text; muted #62665F for captions and hints.
- **Primary (#C44A3C):** coral red, the app's colour: checked boxes, the chosen icon ring, the Upgrade link.
- **Accent (#2F663A):** fern green, for the backdrop and small status marks.
- **Backdrop:** four greens from #21472A to #74AE5E on #132416, back to front.

## Typography

Onest throughout: semibold 14px row labels, regular 14px controls, close to a system UI without being one. DM Mono for small lists and counts.

## Layout

One window centred over a full-bleed backdrop. Rows are a two-column grid (label, controls) split by faint rules; on narrow screens the label sits above its controls and the window scrolls inside.

## Elevation & Depth

The window floats on a deep, soft shadow with a 1px ring. Controls are flat grey fills, never raised.

## Shapes

14px window corners, 7px on buttons and selects, 4px checkboxes, 10px icon tiles.

## Motion

Friendly and springy. The window scales in from 90% with a small overshoot and drops away when closed. Fronds sway a couple of degrees around their stems, each on its own slow cycle. Choices respond at once; sorted lists fade into their new order.

## Components

Traffic-light buttons that work, an app-icon picker of three tiles, plain checkboxes, a grey select with a double chevron, a Connected pill with a status dot, and grey Export and Import buttons.

## Do's and Don'ts

- Do keep the window plain: system-like controls, no colour fills on rows.
- Do draw the backdrop in layers, darker at the back.
- Don't put text over the ferns outside the window.
- Don't use coral for more than a few touches per window.
