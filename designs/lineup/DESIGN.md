---
version: alpha
name: Lineup
description: A loud festival-poster hero on warm cream, with a giant cropped ultra-condensed black wordmark, acid lime and hot magenta accents, square black-bordered boxes and tiny mono caps labels.
colors:
  canvas: "#F4F0E4"
  surface: "#FFFFFF"
  surface-soft: "#EAE5D6"
  ink: "#111111"
  ink-muted: "#55524A"
  primary: "#D6F33C"
  on-primary: "#111111"
  magenta: "#F0287F"
  magenta-deep: "#B8125E"
  hairline: "#111111"
  error: "#C8102E"
  canvas-dark: "#121110"
  card-dark: "#1C1B18"
  on-dark: "#F4F0E4"
  on-dark-muted: "#ABA697"
  hairline-dark: "#E9E4D6"
  primary-dark: "#D6F33C"
  on-primary-dark: "#111111"
  error-dark: "#FF7A8A"
typography:
  display-lg:
    fontFamily: Anton
    fontSize: 180px
    fontWeight: 400
    lineHeight: 0.86
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Anton
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: 0.01em
  body-lg:
    fontFamily: Familjen Grotesk
    fontSize: 26px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.01em
  body-md:
    fontFamily: Familjen Grotesk
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Space Mono
    fontSize: 10px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: 0.08em
  code:
    fontFamily: Space Mono
    fontSize: 10px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.06em
rounded:
  none: 0px
  sm: 0px
  md: 0px
spacing:
  xs: 6px
  sm: 10px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 120ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1)
  base:
    duration: 240ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1.2)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.none}"
    height: 40px
    padding: 0 16px
    typography: "{typography.label}"
    borderWidth: 1.5px
    borderColor: var(--foreground)
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: 40px
    padding: 0 16px
    borderWidth: 1.5px
    borderColor: var(--foreground)
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: 12px
    borderWidth: 1.5px
    borderColor: var(--foreground)
    shadow: none
  tag:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.primary}"
    rounded: "{rounded.none}"
    height: 22px
    padding: 0 8px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: 40px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The hero of a harbour music festival's site, built like a screen-printed poster. Warm cream paper, a giant ultra-condensed black wordmark cropped by the top edge behind everything, and two loud inks used sparingly: acid lime for anything you can press or should read first, hot magenta for the image panel and one tag. Square boxes with black rules hold the facts. Loud, friendly and a little sweaty.

## Colors

- **Canvas (#F4F0E4):** warm cream paper; in dark mode a near-black (#121110) with cream ink.
- **Ink (#111111):** the wordmark, every border and rule, body text. Muted #55524A for meta.
- **Primary lime (#D6F33C):** ticket buttons, the highlight behind the place name, countdown digits on black. Always with black text.
- **Magenta (#F0287F, deep #B8125E):** the duotone image panel and the wordmark's small tag. Never on text blocks.
- **Surface (#FFFFFF):** the secondary button and the small ticket box.

## Typography

Anton for the wordmark (cropped, around 180px), act names, info values and countdown digits, all caps. Familjen Grotesk at 26px medium for the friendly lead sentence and 15px for body. Space Mono at 10px, caps and tracked, for every micro label: nav links, DATES, WHERE, day and time.

## Layout

Thin nav on top; the wordmark sits behind, cut by the frame edge. Two columns on wide frames: left the sentence, two outlined info boxes side by side, two square buttons and the headliner list with hairline rules; right the magenta panel with a tilted tag, a white ticket box and a black countdown overlapping its lower edge. On phones the columns stack and the panel follows the list.

## Elevation & Depth

None from shadows. Depth comes from overlap only: the tag and countdown sit across the panel's edge, and the white ticket box overlaps the image like a sticker.

## Shapes

Square corners everywhere. 1.5px black borders on boxes and buttons; 1px hairline rules between acts. The tag is rotated -4 degrees.

## Motion

Snappy and physical. The wordmark letters drop in from above with a short overshoot, then the boxes stamp in. The crowd in the panel sways slowly and the halftone drifts. Countdown digits flip once a second. Switching the day slides the act list out and back in; hovering an act slides its stage and set time in from the right. Booking ends with a rubber stamp that thumps down.

## Components

Nav: wordmark with a magenta tag, mono caps links, lime TICKETS button. Info box: mono label over an Anton value, black border. Buttons: lime primary with an arrow, white outlined secondary. Act row: Anton name, mono day and time, hairline under. Countdown: black box, lime Anton digits, mono units. Tier chooser: three bordered rows that fill lime when picked.

## Do's and Don'ts

- Do keep every corner square and every border black (cream in dark mode).
- Do let the wordmark crop; it should never fit.
- Do use lime for actions and magenta for imagery, never the other way round.
- Don't add shadows, gradients or rounded pills.
- Don't set body copy in Anton; the condensed face is for names, numbers and the wordmark.
