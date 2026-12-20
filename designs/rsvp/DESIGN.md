---
version: alpha
name: RSVP
description: A clean white events panel floating on a motion-blurred backdrop, with calendar-tile dates, soft blue status pills and rows that open into details.
colors:
  canvas: "#FFFFFF"
  surface: "#F5F5F6"
  surface-soft: "#EDEDEF"
  ink: "#1A1A1D"
  ink-muted: "#62626B"
  primary: "#1A1A1D"
  on-primary: "#FFFFFF"
  accent: "#2F5FD6"
  accent-soft: "#E9EFFC"
  hairline: "#E4E4E7"
  error: "#C2281D"
  canvas-dark: "#141416"
  on-dark: "#EDEDEF"
  primary-dark: "#F2F2F4"
  on-primary-dark: "#141416"
  error-dark: "#FF7266"
typography:
  display-lg:
    fontFamily: Schibsted Grotesk
    fontSize: 28px
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: -0.015em
  body-md:
    fontFamily: Schibsted Grotesk
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Schibsted Grotesk
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Red Hat Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.06em
rounded:
  sm: 8px
  md: 12px
  lg: 28px
spacing:
  sm: 8px
  md: 14px
  lg: 40px
motion:
  fast:
    duration: 150ms
    timingFunction: ease-out
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 600ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 40px
    shadow: 0 30px 80px rgba(20, 30, 40, 0.25)
    borderWidth: 0
  input:
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 12px
  badge:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

An events page for a community or a studio. A single white panel floats on a backdrop that looks like a photo taken from a moving train: long blurred streaks of sky, leaves and sand. Inside, a plain list. Each row starts with a tiny calendar tile (month over day), then the title and a soft blue "Upcoming" pill. Hover a row and it gets a quiet grey wash; open it and the time, place and seats left fold out with an RSVP button. For event lists, meetup pages, talk archives and changelogs with dates.

## Colors

- **Canvas (#FFFFFF):** the panel. The backdrop behind it is decoration, not a token.
- **Surface (#F5F5F6):** hovered and opened rows.
- **Ink (#1A1A1D):** titles; muted text is a cool grey at 5:1 on white.
- **Primary (#1A1A1D):** near-black buttons.
- **Accent (#2F5FD6) on accent-soft (#E9EFFC):** status pills and the seats bar. Blue means upcoming; past events get a grey pill.

## Typography

Schibsted Grotesk throughout: a news-grade grotesk, medium for titles, regular for details. Red Hat Mono, tiny and upper-case, for the month on the calendar tile and for meta labels.

## Layout

One panel, generous padding, a heading and two filter chips on one line, then rows of equal height. The panel is set slightly off-centre and runs past the bottom edge, as if the page continues. On phones the panel fills the width and the pill drops under the title.

## Elevation & Depth

The panel is the only raised thing: a large soft shadow and a thin frosted rim that lets the backdrop show through. Rows and tiles inside are flat, with a 1px hairline on the calendar tile.

## Shapes

Panel at 28px, rows and buttons at 12px, pills at 8px. Calendar tiles are small rounded squares.

## Motion

Calm and smooth. Rows slide in one after another when the list loads or the filter changes. Hover fades in a wash and a one-line preview; opening a row folds the details out in a single ease. The backdrop streaks drift very slowly sideways.

## Components

Calendar tile. Event row with title, status pill and chevron. Filter chips (Upcoming, Past) with a count. Detail fold with time, place, a seats bar and an RSVP button.

## Do's and Don'ts

- Do keep one row open at a time.
- Do show the status in a pill, never in coloured text alone.
- Don't put a second card inside the panel; rows are plain.
- Don't let the backdrop get sharp or busy; it should read as motion, not as a picture.
