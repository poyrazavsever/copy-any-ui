---
version: alpha
name: Frost
description: A dark glassmorphic interface in graphite, with frosted panels, hairline light edges and a soft periwinkle accent.
colors:
  canvas: "#0D0E11"
  surface: "#17191D"
  surface-soft: "#22252B"
  ink: "#F2F3F5"
  ink-muted: "#9A9FA8"
  primary: "#B3BCFF"
  on-primary: "#10121A"
  accent: "#BDC9C0"
  hairline: "#2A2D33"
  error: "#FF7B72"
  canvas-light: "#EEF0F3"
  on-light: "#14161A"
  primary-light: "#4450C8"
  on-primary-light: "#FFFFFF"
  error-light: "#B42318"
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 40px
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.03em
  body-md:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 10px
  md: 14px
  lg: 22px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 140ms
    timingFunction: ease-out
  base:
    duration: 260ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 480ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
    shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35)
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: 999px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 16px 40px rgba(0, 0, 0, 0.35)
    borderWidth: 1px
    borderColor: var(--border)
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

Quiet, dark and made of glass. Panels look like frosted sheets laid over a softly lit room: you can tell there's colour behind them, but never read it. For control panels and tools people keep open at night.

## Colors

- **Canvas (#0D0E11):** graphite, close to black.
- **Surface (#17191D):** the panels. On a coloured backdrop they turn translucent and blur what's behind them.
- **Ink (#F2F3F5):** soft white text; muted text is a cool grey.
- **Primary (#B3BCFF):** periwinkle, for buttons, toggles and the one thing that's on.
- **Accent (#BDC9C0):** a pale sage for secondary data.

## Typography

Geist throughout, medium weight for headings, tight at large sizes. Geist Mono for readings and figures.

## Layout

Panels float with even 16px gaps. One large number per panel; labels stay small and quiet.

## Elevation & Depth

Glass, not shadow. Each panel has a 1px edge a little lighter than itself and a faint highlight along its top, as if light catches the rim. A wide, dark, soft shadow sits underneath; no coloured glows.

## Shapes

Generous curves: 14px on controls, 22px on panels, full pills on buttons and toggles.

## Motion

Smooth and weighted. Things glide in and decelerate gently, like a sheet sliding over another; nothing jumps.

## Components

Periwinkle pill buttons with dark text. Panels are frosted with a light edge. Toggles and sliders fill with periwinkle when on.

## Do's and Don'ts

- Do put something softly coloured behind the glass; frost over flat black just looks grey.
- Do keep the highlight on the top edge only.
- Don't add coloured glows or neon; the light comes from behind, not from the panels.
