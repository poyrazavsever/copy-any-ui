---
version: alpha
name: Orbit
description: A restrained studio hero on pure white, with one short sentence, a tiny black button and a slow spiral of oval project thumbnails that smear into colour at the edge.
colors:
  canvas: "#FFFFFF"
  surface: "#F7F7F6"
  surface-soft: "#EFEFED"
  ink: "#0E0E0D"
  ink-muted: "#8E8E8A"
  primary: "#0E0E0D"
  on-primary: "#FFFFFF"
  accent: "#2F4BFF"
  rust: "#B5532A"
  hairline: "#E6E6E3"
  error: "#C62A1F"
  canvas-dark: "#0B0B0A"
  on-dark: "#EDEDEA"
  primary-dark: "#F2F2EF"
  on-primary-dark: "#0B0B0A"
  error-dark: "#FF6B5E"
typography:
  display-lg:
    fontFamily: Inter Tight
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.015em
  body-md:
    fontFamily: Inter Tight
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Inter Tight
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 10px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 14px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 240ms
    timingFunction: ease-out
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 28px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: 999px
    height: 28px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: 999px
    height: 36px
    padding: 0 12px
  badge:
    rounded: 999px
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A design studio's front door that says almost nothing and lets the work circle around it. Pure white, one sentence in the middle with its second half in grey, a tiny black "Let's talk" pill, and thirty small oval thumbnails turning on a slow spiral. For agencies, portfolios and anyone whose work is the argument.

## Colors

- **Canvas (#FFFFFF):** plain white, nothing on it but type and thumbnails.
- **Ink (#0E0E0D):** near-black for the sentence and the one button.
- **Ink muted (#8E8E8A):** the grey second half of the sentence; it is part of the voice, not a disabled state.
- **Accent (#2F4BFF) and rust (#B5532A):** appear only inside thumbnails and in the motion-blur streaks at the edge of the spiral.

## Typography

Inter Tight throughout, small and semibold for the sentence, tight tracking. Nothing on the page is large; the restraint is the point. Geist Mono for tiny meta lines and years.

## Layout

Centred. The sentence and button sit in the middle of the frame, a stacked two-line wordmark in the top-left corner, a grey "Menu" pill in the top-right. Everything else is the spiral, which fills the frame edge to edge and is allowed to run off it.

## Elevation & Depth

Flat. Thumbnails are small ovals with gradient "photos" and a hairline inset edge; no drop shadows. Depth comes only from size: thumbnails shrink as they move inward.

## Shapes

Ovals and pills. Buttons, the menu and the email field are fully rounded; panels such as the menu use 14px.

## Motion

Calm and continuous. The spiral turns slowly and draws inward over about fifty seconds; thumbnails fade in at the rim as colourful motion-blur streaks and fade out near the sentence. Hovering a thumbnail holds the spiral still, enlarges that one and shows its caption. Text rises in once with a short blur.

## Components

A tiny black pill button. A grey menu pill that opens a small list. An inline email field that replaces the button when clicked. Captions as small black pills with the project name and year.

## Do's and Don'ts

- Do keep the sentence short: one line of claim, one line of grey qualifier.
- Do let the thumbnails carry all the colour.
- Don't add sections, cards or icons around the spiral.
- Don't speed the spiral up; it should feel like it is barely moving.
