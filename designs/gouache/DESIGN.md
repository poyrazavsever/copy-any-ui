---
version: alpha
name: Gouache
description: A painted seaside behind frosted paper. Cream and deep sea blue, a soft serif, ochre details and a fine dithered dot texture that fades over the paint.
colors:
  canvas: "#F1EBDD"
  surface: "#EAE3D3"
  surface-soft: "#E2DAC7"
  ink: "#22272A"
  ink-muted: "#575D60"
  primary: "#24414D"
  on-primary: "#F6F1E6"
  accent: "#C98B3C"
  sea: "#3F6B72"
  hairline: "#D6CDB8"
  error: "#A3261C"
  canvas-dark: "#14181A"
  on-dark: "#ECE6D8"
  primary-dark: "#F2EBDD"
  on-primary-dark: "#14181A"
  error-dark: "#FF8A7A"
typography:
  display-lg:
    fontFamily: Young Serif
    fontSize: 26px
    fontWeight: 400
    lineHeight: 1.15
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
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
  sm: 10px
  md: 14px
  lg: 22px
spacing:
  sm: 8px
  md: 14px
  lg: 28px
motion:
  fast:
    duration: 200ms
    timingFunction: ease-out
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 0.7, 0.2, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.22, 0.7, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
    height: 40px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 26px
    shadow: 0 24px 60px rgba(20, 24, 26, 0.28)
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 12px
  badge:
    rounded: "{rounded.lg}"
    padding: 2px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A sign-up form laid over an oil sketch of a harbour. The painting does the talking: a dusty blue sky, heavy clouds, an old fortress on the shore and a restless sea. The form floats on frosted paper above it, and a fine dithered dot pattern fades in from the top, like a print screen over canvas. For creative tools, travel, and anything that wants a slower, more crafted first impression.

## Colors

- **Canvas (#F1EBDD):** unbleached paper. In dark mode, a deep harbour-night (#14181A).
- **Surface (#EAE3D3):** the frosted card, a touch darker than the paper and translucent over the paint.
- **Ink (#22272A):** a blue-black, never pure black.
- **Primary (#24414D):** deep sea blue for the main button. In dark mode the button turns to cream on dark, like a white card held up to the light.
- **Accent (#C98B3C):** ochre from the cliffs, for focus rings and small marks.
- **Painting:** sky #8FA6B2 to #E3D3B0, sea #3F6B72 to #24414D, cliffs in ochre and umber.

## Typography

Young Serif for the welcome line: soft, chunky, a little old-fashioned. Hanken Grotesk for fields, buttons and help text. Red Hat Mono only for tiny captions such as the painting credit.

## Layout

The painting fills the frame twice: blurred at the edge, then sharp inside a rounded inset frame. The card sits centred on it, narrow (about 340px), with a single column of controls: two alternative sign-ins, a divider, email, password, the main button, then a quiet link.

## Elevation & Depth

The only layered thing is the card: translucent surface, a backdrop blur, a hairline and one long soft shadow. Everything else is paint.

## Shapes

Rounded: 22px on the card and the inset painting, 10px on fields, fully round on buttons. The painting itself is made of soft, slightly wobbling shapes, never hard geometry.

## Motion

Calm and slow. Clouds drift across the sky over half a minute, foam lines slide along the shore, and the boat rocks gently. The card rises and fades in once; its fields follow in a short stagger. Errors appear without shaking.

## Components

Pill buttons: a filled primary and outline alternatives with clearly visible borders. Fields with a label above, an inline show and hide toggle on the password, a three-step strength bar, and plain-language errors below.

## Do's and Don'ts

- Do keep the painting behind exactly one card.
- Do use the dither pattern as texture only, fading out before the card.
- Don't use real brand logos on the alternative sign-in buttons; use neutral glyphs.
- Don't make the card opaque; a hint of the paint should show through.
