---
version: alpha
name: Brass
description: Dark checkout windows in charcoal and pale gold. Mono labels with wide tracking, hairline rules, and gold only on what is chosen or pressed.
colors:
  canvas: "#0E0E0C"
  surface: "#151513"
  surface-soft: "#1D1D1A"
  ink: "#ECE8DC"
  ink-muted: "#A29D90"
  primary: "#E6D9A8"
  on-primary: "#17150D"
  accent: "#C9B46E"
  hairline: "#2A2925"
  error: "#F2786A"
  canvas-light: "#F4F1E8"
  card-light: "#FBF9F3"
  on-light: "#1A1914"
  primary-light: "#6F5A17"
  on-primary-light: "#FFFFFF"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Hanken Grotesk
    fontSize: 30px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.01em
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Martian Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: 0.16em
  code:
    fontFamily: Martian Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0.06em
rounded:
  sm: 3px
  md: 4px
  lg: 8px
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
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 44px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: 0 24px 48px -24px rgba(0,0,0,0.55)
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  input:
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 12px
  badge:
    rounded: 2px
    padding: 1px 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A checkout set like a trading desk at night. Two charcoal windows with tiny window dots, every label in spaced-out upper-case mono, and pale gold reserved for the thing you picked and the button you press. Prices and totals are numbers you can read at a glance. For paid exams, licences, seats and plans where the order has to feel exact.

## Colors

- **Canvas (#0E0E0C):** warm charcoal, nearly black.
- **Surface (#151513):** window panels, one step up; hairlines #2A2925 split rows.
- **Ink (#ECE8DC):** warm off-white; muted #A29D90 for labels and notes.
- **Primary (#E6D9A8):** pale gold, for the chosen chip, the selected outline and the pay button. In light mode it turns to a deep brass #6F5A17.
- **Accent (#C9B46E):** a darker gold for rules and small marks.

## Typography

Hanken Grotesk for headings, names and the total: plain and a little tight. Martian Mono for every label, price, note and button, upper-case at 0.1 to 0.16em tracking, which gives the page its instrument feel.

## Layout

Two equal windows side by side on wide screens: choose on the left, review on the right. They stack on narrow screens and the page scrolls. Inside, a numbered label, then a chip row or a list, then a footnote pinned to the bottom.

## Elevation & Depth

Windows float on one long, soft drop shadow and a 1px hairline. Nothing else casts shadows.

## Shapes

Nearly square: 3px on chips, rows and buttons, 8px on windows.

## Motion

Precise and quick. Choosing a seat moves the gold outline; the matching review row flashes pale gold once; subtotal, discount and total count to their new values over half a second with an ease-out. A discount row slides in from above when a code is applied.

## Components

Segmented chips for the level, a selectable list with a mono price box per row, coupon chips that toggle with a check and an x, and a full-width pale gold pay button that spins and lands on a check.

## Do's and Don'ts

- Do set every label and number in the mono face, upper-case, tracked out.
- Do keep gold for selection and the main action only.
- Don't round corners past 8px or add gradients to the windows.
- Don't change a total without letting it count.
