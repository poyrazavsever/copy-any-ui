---
version: alpha
name: Tumbler
description: A charcoal device widget on pale grey, with a blurred number wheel, round humanist digits and one bright green pill.
colors:
  canvas: "#E8E8E6"
  surface: "#E0E0DD"
  surface-soft: "#D6D6D2"
  ink: "#1C1C1B"
  ink-muted: "#575754"
  primary: "#2D2D2C"
  on-primary: "#F4F4F2"
  accent: "#7BEA6C"
  accent-deep: "#1E4A1F"
  hairline: "#D0D0CC"
  error: "#B3261E"
  canvas-dark: "#111111"
  on-dark: "#EDEDEB"
  primary-dark: "#EDEDEB"
  on-primary-dark: "#111111"
  error-dark: "#FF8A7A"
typography:
  display-lg:
    fontFamily: Onest
    fontSize: 40px
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: -0.02em
  body-md:
    fontFamily: Onest
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Onest
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Azeret Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 12px
  md: 20px
  lg: 36px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 140ms
    timingFunction: ease-out
  base:
    duration: 340ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.64, 1)
  slow:
    duration: 600ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.64, 1)
components:
  button-primary:
    backgroundColor: "{colors.accent-deep}"
    textColor: "{colors.accent}"
    rounded: "{rounded.lg}"
    height: 44px
    padding: 0 22px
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
  input:
    rounded: "{rounded.sm}"
    height: 42px
    padding: 0 14px
  badge:
    rounded: "{rounded.lg}"
    padding: 3px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A focus timer that looks like a widget lifted off a phone's home screen. A charcoal tile with very round corners sits on pale grey; inside it a column of minutes rolls like a tumbler lock, the chosen number crisp and its neighbours blurred and fading away. One bright green pill starts the clock. For productivity and wellbeing tools that want a single, tactile control instead of a form.

## Colors

- **Canvas (#E8E8E6):** pale, slightly warm grey, like a phone wallpaper.
- **Primary (#2D2D2C):** charcoal, the widget body and the main text button. In dark mode the canvas drops to #111111 and the widget stays charcoal with a hairline.
- **Accent (#7BEA6C) on accent-deep (#1E4A1F):** the go colour, only on the Start pill and the running ring.
- **Ink (#1C1C1B) and muted (#575754):** body text; muted still clears 4.5:1 on the canvas.

## Typography

Onest everywhere: round, open, friendly digits that stay legible when blurred. Numbers are tabular so the wheel never jitters. Azeret Mono only for small session logs and keyboard hints.

## Layout

Two columns on wide screens: a short pitch with three points on the left, the widget as the centrepiece on the right. On narrow screens the widget comes first and the points stack below it.

## Elevation & Depth

Almost none. The widget is a flat charcoal tile with a very soft drop shadow, the same as a home-screen widget. No inner cards.

## Shapes

Very round: 36px on the widget, full pills on buttons, circles for the countdown ring and icon buttons.

## Motion

Springy and physical. The wheel follows a drag or a scroll with no lag, then snaps to the nearest minute with a little overshoot. Distance from the centre drives blur, fade and scale. Start springs into a countdown ring that drains as the minutes pass; the seconds tick around its edge.

## Components

Number wheel (spinbutton, arrow keys, mouse wheel and drag), the green Start pill, a countdown ring with Pause and Reset, and small round icon buttons in translucent white.

## Do's and Don'ts

- Do keep the widget charcoal in both modes; it is a device, not a page surface.
- Do use green only for start and running states.
- Don't add borders inside the widget; spacing alone separates the wheel and the controls.
