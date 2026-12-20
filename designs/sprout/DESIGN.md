---
version: alpha
name: Sprout
description: A bright consumer-finance landing style on white, with a big leaf-green panel dotted at its edges, bold geometric headings and notification cards that pop in.
colors:
  canvas: "#FFFFFF"
  surface: "#F4F5F2"
  surface-soft: "#ECEEEA"
  ink: "#121512"
  ink-muted: "#636A61"
  primary: "#121512"
  on-primary: "#FFFFFF"
  accent: "#6CCF67"
  leaf: "#2E8F3A"
  hairline: "#E4E7E2"
  error: "#C8321E"
  canvas-dark: "#0D100D"
  on-dark: "#EDF2EB"
  primary-dark: "#EDF2EB"
  on-primary-dark: "#0D100D"
  error-dark: "#FF7B66"
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 34px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.02em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 8px
  md: 12px
  lg: 16px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 160ms
    timingFunction: ease-out
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.3, 0.8, 0.3, 1)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1.15)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
    height: 42px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: none
    borderWidth: 0
  input:
    rounded: "{rounded.md}"
    height: 42px
    padding: 0 14px
  badge:
    rounded: 999px
    padding: 3px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The feature section of a savings app's landing page. A white page, a bold two-line promise, and a list of features that open one at a time like an accordion while a thin bar fills and hands over to the next. Beside it, a large leaf-green panel scattered with clusters of white dots, and in its middle a single notification card showing what the open feature just did. For consumer products that want to feel cheerful and certain, not like a bank.

## Colors

- **Canvas (#FFFFFF):** plain white; the green does the talking.
- **Surface (#F4F5F2):** the open feature's panel, a light grey with a trace of green.
- **Ink (#121512):** near-black for headings and buttons; muted text is a soft grey-green.
- **Primary (#121512):** buttons are near-black, so green stays reserved for the showcase.
- **Accent (#6CCF67):** leaf green, the big panel. Used as a large field, never as small text.
- **Leaf (#2E8F3A):** a deeper green for progress bars, eyebrows and pills on the panel.

## Typography

Plus Jakarta Sans throughout: bold and tightly tracked for headings, regular for paragraphs, semibold for feature names and amounts. Geist Mono only for figures in tables or code.

## Layout

Two columns. The text column is narrower: eyebrow, two-line heading, then the feature list with hairlines between closed rows. The green panel is taller than the list and carries one centred card. On small screens the panel drops under the list.

## Elevation & Depth

Flat. The open feature is a grey panel without a border; the notification card is the only thing with a shadow, a soft green-tinted one, because it sits on colour.

## Shapes

Generous rounding: 16px on feature panels and buttons, 22px on the green panel, 14px on cards, fully round pills and avatars. Dots are perfect circles on a 9px grid.

## Motion

Springy and cheerful. The progress bar fills over five seconds and pauses while the pointer is over the list; when it finishes, the next feature opens. The notification card rises in with a slight overshoot, and the green pill above it pops in a beat later. The white dots twinkle and drift slowly. With reduced motion everything is still and features change only on click.

## Components

Accordion rows with a progress bar on the open one. A notification card: round dark avatar, name, small meta line, amount on the right. A green pill with a white ring for the result. Near-black buttons with white labels.

## Do's and Don'ts

- Do keep one card on the green panel at a time; the panel is a stage, not a dashboard.
- Do write amounts with cents and real times.
- Don't put green text on white for body copy; use the deeper leaf for small accents only.
- Don't add gradients or glows to the panel; flat green and white dots only.
