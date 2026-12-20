---
version: alpha
name: Dusk
description: A dark interface in deep violet, with warm amber buttons and lavender highlights.
colors:
  canvas: "#17131F"
  surface: "#211B2C"
  surface-soft: "#2A2337"
  ink: "#F1EAF7"
  ink-muted: "#A99CBA"
  primary: "#F2A541"
  on-primary: "#2A1704"
  accent: "#B48CF2"
  hairline: "#352B44"
  error: "#FF6B6B"
  canvas-light: "#FAF7FD"
  on-light: "#1E1729"
  primary-light: "#A35C00"
  on-primary-light: "#FFFFFF"
  error-light: "#C92A2A"
typography:
  display-lg:
    fontFamily: Sora
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.3
rounded:
  sm: 8px
  md: 12px
  lg: 18px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 110ms
    timingFunction: ease-out
  base:
    duration: 200ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  slow:
    duration: 320ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
    shadow: 0 1px 2px rgba(8, 4, 16, 0.4)
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: 0 12px 32px rgba(8, 4, 16, 0.35)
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

The sky just after sunset. A deep violet base, amber for action and lavender for highlights. Good for creative tools, music and evening reading.

## Colors

- **Canvas (#17131F):** deep violet-black; surfaces step up in violet.
- **Ink (#F1EAF7):** soft lilac-white text.
- **Primary (#F2A541):** warm amber buttons with dark brown text.
- **Accent (#B48CF2):** lavender, for links, focus and charts.

## Typography

Sora for headings, Manrope for body text.

## Layout

Spacious, with content on raised violet cards.

## Elevation & Depth

Deep. Cards sit on soft, dark shadows; buttons stay flat, with no glow.

## Shapes

Rounded: 12px on controls, 18px on cards.

## Motion

Smooth and lively. Elements glide in with a quick ease-out.

## Components

Amber primary buttons; ghost buttons in lavender. Cards are a step lighter than the canvas, with a hairline border.

## Do's and Don'ts

- Do keep amber for the main action only.
- Don't put lavender text on amber.
