---
version: alpha
name: Trailhead
description: A dense, high-contrast dark roadmap window set on a warm apricot backdrop, with thick rounded timeline bars in electric violet, hot magenta and golden yellow, a red today line and crisp grotesk type.
colors:
  canvas: "#1C1C21"
  surface: "#26262D"
  surface-soft: "#2A2A31"
  ink: "#F4F4F6"
  ink-muted: "#A0A0AB"
  primary: "#7A4DFF"
  on-primary: "#FFFFFF"
  accent: "#EE2A7B"
  accent-yellow: "#FFC51A"
  today: "#FF4D4D"
  backdrop: "#FFC266"
  hairline: "#34343C"
  error: "#FF6B6B"
  canvas-light: "#FFFFFF"
  on-light: "#18181D"
  primary-light: "#6A3DF0"
  on-primary-light: "#FFFFFF"
  error-light: "#C9252B"
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.01em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.2
  code:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 6px
  md: 10px
  lg: 14px
  full: 9999px
spacing:
  sm: 6px
  md: 12px
  lg: 24px
motion:
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 220ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  slow:
    duration: 420ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 30px
    padding: 0 12px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 30px
    padding: 0 12px
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 14px
    borderWidth: 1px
    borderColor: var(--border)
  badge:
    backgroundColor: "{colors.today}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 18px
    padding: 0 6px
    typography: "{typography.label}"
  bar:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 28px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A product roadmap as a gantt chart. A near-black app window with 14px corners sits on a flat apricot backdrop, so the whole thing reads like a framed screenshot. Inside: a breadcrumb and a bold title, a member stack, small ghost buttons, a ruler of tiny day numbers, a people column and rows of thick rounded bars in three loud colours. Dense, vivid, high-contrast, built for scanning.

## Colors

- **Window (#1C1C21):** the canvas in dark mode; white in light mode. The apricot backdrop (#FFC266) stays in both.
- **Ink (#F4F4F6):** names and titles; grey (#A0A0AB) for roles, dates and ruler numbers.
- **Violet (#7A4DFF), magenta (#EE2A7B), yellow (#FFC51A):** one colour per workstream (product, platform, launch). White text on violet and magenta, near-black on yellow.
- **Grey bars (#3A3A42):** drafts, with muted text.
- **Today (#FF4D4D):** the thin vertical line and its tag. Nothing else is red.
- **Hairline (#34343C):** row rules, week lines and the tooltip border.

## Typography

Plus Jakarta Sans everywhere: 700 for the window title, bar labels and names; 500 for roles and body. JetBrains Mono at 10px for ruler numbers and bar date ranges, tabular.

## Layout

The window fills the backdrop with 32px of apricot around it (12px on phones). Header in two rows on small screens, one row from 48rem. Below it one scroll area: a sticky people column (188px, 52px avatars-only on phones) and a timeline whose ruler sticks to the top. Rows are 40px with 28px bars. On phones the timeline scrolls sideways on purpose.

## Elevation & Depth

Flat. The only floating element is the tooltip card: one step lighter (#2A2A31) with a 1px hairline and a short dark shadow to lift it off the bars.

## Shapes

6px corners on bars, buttons and the today tag; 10px on the tooltip; 14px on the window; circles for avatars and the zoom thumb.

## Motion

Quick and snappy. Bars grow in from their start date when the window opens, staggered by row. Dragging a bar snaps it to whole days and it glides into each slot on the base token; dragging the right edge resizes it. Switching Week and Month re-scales every bar in place. Filtering a person dims the other rows. The today tag has a slow pulsing dot. The tooltip fades and rises in on hover or focus.

## Components

Bar: bold label plus a mono date range, optional status dot, a resize grip on the right edge. People cell: avatar, name, role; pressed state is a lighter row. Tooltip card: owner, title, project, dates and the workstream dot. Ghost buttons: Date and Share. Segmented zoom: Week and Month.

## Do's and Don'ts

- Do keep three workstream colours plus grey; never add a fourth hue.
- Do keep bars at 28px with the label left-aligned and readable.
- Do let the timeline scroll sideways on narrow screens rather than squashing days.
- Don't put shadows on bars; only the tooltip floats.
- Don't use red for anything but today.
