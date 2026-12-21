---
version: alpha
name: Abode
description: A soft mortgage-calculator widget on a pale pistachio backdrop, with a warm off-white card, a lavender result block holding a big light-weight monthly figure, and a candy gradient slider that ends in a magenta pill.
colors:
  canvas: "#E4ECBE"
  surface: "#F6F1EC"
  surface-soft: "#EDE6DF"
  field: "#FFFFFF"
  ink: "#2A2233"
  ink-muted: "#665D6E"
  primary: "#B8317F"
  on-primary: "#FFFFFF"
  orchid: "#D452B8"
  lavender: "#D9C6F5"
  plum: "#3B2A5A"
  mark: "#D5E0A2"
  hairline: "#E2D9CF"
  error: "#B3302A"
  canvas-dark: "#191C11"
  card-dark: "#24212A"
  on-dark: "#F3EEF6"
  on-dark-muted: "#ABA2B3"
  hairline-dark: "#38333F"
  primary-dark: "#F08ACB"
  on-primary-dark: "#2B0A1F"
  error-dark: "#FF8C82"
typography:
  display-lg:
    fontFamily: Outfit
    fontSize: 52px
    fontWeight: 300
    lineHeight: 1
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Outfit
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
  body-md:
    fontFamily: Outfit
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Outfit
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 14px
  lg: 18px
  xl: 24px
  full: 9999px
spacing:
  xs: 6px
  sm: 10px
  md: 16px
  lg: 22px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.4, 1)
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 620ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 0 24px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 36px
    padding: 0 16px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: 20px
    shadow: none
  result:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.plum}"
    rounded: "{rounded.lg}"
    padding: 18px
  input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 14px
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A mortgage calculator for a home-buying app, shown as one friendly widget. A pale pistachio backdrop with a huge, faint outline mark drawn in a slightly darker lime; in the middle a warm off-white card with no shadow at all. Inside it, a lavender block with the monthly figure in a big, thin geometric number, then plain fields, segmented chips, a candy gradient slider and a magenta pill. Soft, calm and numerate: it reads like a widget you would trust with your rent.

## Colors

- **Canvas (#E4ECBE):** pale pistachio backdrop; the outline mark sits on it in #D5E0A2. In dark mode a deep olive (#191C11).
- **Surface (#F6F1EC):** the warm off-white card. The summary box is a slightly darker inset (#EDE6DF); inputs and the selected chip are pure white.
- **Lavender (#D9C6F5) and plum (#3B2A5A):** the result block and its number. Nothing else is lavender.
- **Primary (#B8317F) to orchid (#D452B8):** the pre-approval pill, and the hot end of the slider.
- **Slider gradient:** pale lime (#E6EEA0) through pink (#F2A6C9) to magenta (#E0469B); the empty part of the track is hatched.
- **Ink (#2A2233):** a purple-tinted near-black; muted #665D6E for labels and helper amounts.

## Typography

Outfit throughout. The monthly figure is light (300) at 52px with tight tracking, so it feels airy rather than loud. Labels are 13px medium, values 14px regular with tabular figures. DM Mono appears only for tiny rate notes.

## Layout

One centred card, 360px wide, with 20px padding and 16px between groups: title, result block, home price, down payment chips, loan term slider, summary, button. On wide frames a second card of the same style sits beside it with the amortisation chart. On phones the single card fills the width and the section scrolls.

## Elevation & Depth

Flat. The card has no shadow and no border; it separates from the backdrop by colour alone. The only depth is the white chip and white thumb lifting off the warm card.

## Shapes

24px card corners, 18px on the result block, 14px on inputs, 10px on chips, a square-ish 8px thumb, and a full pill for the main button. The background mark is a single thick outline ring with a gable roof inside it.

## Motion

Quiet and numeric. Every figure rolls: digits slide vertically to their new values on the slow curve (620ms) whenever an input changes. Chips swap their white fill with a short press; the slider bubble follows the thumb and pops when the term changes. The background mark turns once every few minutes. Pre-approval spins, then the card content cross-fades into a success state.

## Components

Result block: lavender, big rolling monthly figure, "per month" under it, a faint outline mark in the corner. Input: white, rounded 14, formats thousands while you type. Chips: five down-payment shares, selected one white. Term slider: hatched track filled with the gradient, bubble showing years above a white thumb. Summary: inset rows with right-aligned values. Button: magenta-to-orchid pill.

## Do's and Don'ts

- Do keep the card shadowless; colour does the separating.
- Do make every number roll, never jump.
- Do keep lavender for the result only, magenta for the one action.
- Don't add borders around groups or cards inside the card; the summary inset is the only box.
- Don't make the big number bold; its weight is light.
