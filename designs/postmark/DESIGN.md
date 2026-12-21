---
version: alpha
name: Postmark
description: A moody, quiet studio contact page. Dark green-grey dusk over a misty field with a lone cabin, cream type in a plain grotesk with italic serif accents, and a letter that folds, gets stamped and flies off.
colors:
  canvas: "#1B1F1A"
  surface: "#232822"
  surface-soft: "#2C322B"
  ink: "#EDE6D6"
  ink-muted: "#AAA897"
  primary: "#EDE6D6"
  on-primary: "#1B1F1A"
  accent: "#D9A35B"
  stamp: "#B4532F"
  hairline: "#363C34"
  error: "#F0907A"
  canvas-light: "#E7EAE2"
  card-light: "#F3F4EF"
  on-light: "#1E231D"
  primary-light: "#1E231D"
  on-primary-light: "#F3F1E8"
  error-light: "#A9361C"
typography:
  display-lg:
    fontFamily: Libre Caslon Text
    fontSize: 30px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Libre Caslon Text
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.25
  body-md:
    fontFamily: Familjen Grotesk
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Familjen Grotesk
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  wordmark:
    fontFamily: Familjen Grotesk
    fontSize: 88px
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: -0.04em
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.06em
rounded:
  sm: 6px
  md: 8px
  lg: 8px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 180ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  base:
    duration: 380ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  slow:
    duration: 700ms
    timingFunction: cubic-bezier(0.65, 0, 0.35, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 12px
  input:
    rounded: "{rounded.md}"
    height: 52px
    padding: 18px 14px 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The contact section of Lowmoor, a small design studio. It is dusk: layered hills, a misty field and a lone cabin with one lit window sit behind a huge wordmark, and banks of fog drift across. On top, a plain statement, two office cards with live local times, and a calm, careful form. Sending it is the moment: the form folds into an envelope, a postmark is drawn onto it, and it flies away. Quiet, restrained, a little romantic.

## Colors

- **Canvas (#1B1F1A):** dark green-grey dusk; the hills step down from it in darker greens. In light mode a pale fog (#E7EAE2) with grey-green hills.
- **Ink (#EDE6D6):** cream for all text and the primary button; muted (#AAA897) for labels and captions.
- **Accent (#D9A35B):** lamp amber, used for the cabin window, the slider fill and the open-now dot.
- **Stamp (#B4532F):** rust, only on the stamp and the postmark.
- **Surface (#232822):** the form panel and office cards, slightly translucent so the scene reads through.

## Typography

Familjen Grotesk for the wordmark (bold, tightly tracked), the form and body. Libre Caslon Text for the statement and the success note, with italic words as accents. Geist Mono, small and upper-case, for times, counters and the postmark.

## Layout

Two columns on wide screens: wordmark, statement and offices on the left, the form on the right. On phones the form follows the offices in one scrolling column, fields full width.

## Elevation & Depth

Depth comes from the scene: hills in three layers, fog in front of the far ones. Panels are flat with a hairline and a light backdrop blur; no shadows.

## Shapes

8px corners on panels, inputs and buttons; topic chips are full pills; the postmark is a circle with wavy cancellation lines.

## Motion

Calm and slow. Fog drifts across the field, the cabin window flickers faintly, and the office clocks tick. Labels float up when a field is focused; chips fill on select; the budget bubble follows the thumb. Invalid fields shake gently once. Sending folds the form into an envelope, closes the flap, draws the postmark, and the letter flies off before the thank-you note fades in.

## Components

Office card with city, address, live time and an open or closed dot. Floating-label input and textarea with a character counter. Topic chips (multi-select). Range slider with a value bubble. Envelope with stamp and postmark. Success note with expected reply time.

## Do's and Don'ts

- Do keep the scene behind everything; text always sits on canvas or a panel.
- Do use the serif only for statements and italic accents.
- Don't use the rust stamp colour for buttons or errors.
- Don't add more than one lit window; the cabin is the only warm light.
