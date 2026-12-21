---
version: alpha
name: Lodge
description: A calm, warm cabin-booking page. Sand and terracotta, a soft serif for prices and dates, a little painted cabin with smoke curling from its chimney beside a two-month calendar.
colors:
  canvas: "#F3EADF"
  surface: "#FBF6EF"
  surface-soft: "#EADFCF"
  ink: "#3A2A1E"
  ink-muted: "#6E5B4B"
  primary: "#B5502F"
  on-primary: "#FFFFFF"
  accent: "#6B7A3A"
  hairline: "#E2D5C3"
  error: "#B3261E"
  canvas-dark: "#1E1713"
  card-dark: "#2A211B"
  on-dark: "#F3EADF"
  muted-foreground-dark: "#BBA994"
  hairline-dark: "#3D3128"
  primary-dark: "#E07A55"
  on-primary-dark: "#1E1713"
  error-dark: "#F28B7A"
typography:
  display-lg:
    fontFamily: Lora
    fontSize: 34px
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: -0.01em
  body-md:
    fontFamily: Karla
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Karla
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 14px
  lg: 18px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 180ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  base:
    duration: 360ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 700ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 48px
    padding: 0 22px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 22px
    shadow: 0 1px 2px rgba(58, 42, 30, 0.06), 0 12px 32px rgba(58, 42, 30, 0.08)
  chip:
    rounded: "{rounded.full}"
    padding: 4px 12px
  input:
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 14px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The booking page of one small cabin in the woods. Calm and quiet, like the place itself: a sand-coloured page, a little painted scene of the cabin at dusk with smoke curling from the chimney, and beside it a booking card with a two-month calendar. Picking dates should feel as unhurried as the stay.

## Colors

- **Canvas (#F3EADF):** warm sand. Dark mode is espresso (#1E1713) and the scene turns to night.
- **Surface (#FBF6EF):** the booking card, a shade lighter than the page.
- **Ink (#3A2A1E):** deep brown for text; muted (#6E5B4B) for weekday letters, hints and line items.
- **Primary (#B5502F):** terracotta for the selected dates, the range band (at 14%) and the Reserve button. A lighter clay (#E07A55) in dark mode.
- **Accent (#6B7A3A):** olive, for the pines in the scene and the "free cancellation" note.

## Typography

Lora for the cabin's name, the price and the month names, at medium weight. Karla for everything else: day numbers, labels, the price breakdown. JetBrains Mono, small, for the dates summary and booking codes.

## Layout

Two columns on wide screens: the scene on the left as a tall rounded picture with the cabin's facts over it, the booking card on the right with two months side by side. Under the calendar, guests and the price breakdown sit next to the Reserve button. On phones the scene becomes a short banner and the calendar shows one month.

## Elevation & Depth

The booking card sits on a soft, low brown shadow. Everything inside it is flat: day cells, the stepper and the breakdown use fills and hairlines, not shadows.

## Shapes

18px on the card and the scene, 14px on buttons, full circles for selected days and stepper buttons, full pills for chips. The range band is a flat strip that runs between the two selected circles.

## Motion

Slow and soft. The range band fills from the first night to the last, one day after another. Hovering a later day previews the range before you click. Months slide sideways when you page. Prices roll digit by digit as nights or guests change. Smoke puffs rise and fade from the chimney on a loop, stars twinkle at night. Reserve shrinks into a spinner, then opens into a check.

## Components

Calendar: month title, weekday initials, day buttons; booked nights struck through. Range band: terracotta tint behind the selected nights. Guests stepper: minus, a rolling number, plus. Price breakdown: nights times rate, extra guests, cleaning, total. Hint chip: minimum stay, turns terracotta when a choice breaks it.

## Do's and Don'ts

- Do show booked nights in place, struck through, rather than hiding them.
- Do keep the total visible next to the Reserve button.
- Don't use more than one terracotta fill per row of the calendar besides the range.
- Don't animate the scene beyond smoke, stars and the window light.
