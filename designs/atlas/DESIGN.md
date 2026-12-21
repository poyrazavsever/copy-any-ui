---
version: alpha
name: Atlas
description: A warm grey travel page with one near-black boarding pass as its hero, huge airport codes that roll into place like a departures board, and a single signal orange for the things you press.
colors:
  canvas: "#EEEBE5"
  surface: "#F8F6F1"
  surface-soft: "#E4E0D8"
  ink: "#151412"
  ink-muted: "#5F5A52"
  primary: "#FF5A1F"
  on-primary: "#151412"
  accent: "#FF5A1F"
  ticket: "#161513"
  on-ticket: "#F4F1EA"
  hairline: "#D8D3C9"
  error: "#B42318"
  canvas-dark: "#141311"
  on-dark: "#EEEBE5"
  card-dark: "#1D1C19"
  muted-foreground-dark: "#A49F95"
  hairline-dark: "#302E2A"
  primary-dark: "#FF6A33"
  on-primary-dark: "#141311"
  error-dark: "#FF8A7A"
typography:
  display-lg:
    fontFamily: Archivo
    fontSize: 52px
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: -0.035em
  code-xl:
    fontFamily: Archivo
    fontSize: 64px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.02em
  body-md:
    fontFamily: Archivo
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Archivo
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: IBM Plex Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.08em
rounded:
  sm: 8px
  md: 14px
  lg: 20px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
  base:
    duration: 280ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 640ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 22px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: none
  ticket:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.on-ticket}"
    rounded: "{rounded.lg}"
    padding: 20px
  input:
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 18px
  chip:
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 14px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The hero of a flight search product that sells the long way round. A warm grey page, a heavy headline, and beside it one black boarding pass with the route printed in huge three-letter codes. Pick a popular route and the codes roll letter by letter like a station board; search and three fares slide up under the pill; choose one and the pass gets stamped.

## Colors

- **Canvas (#EEEBE5):** warm paper grey; in dark mode a near-black brown (#141311).
- **Surface (#F8F6F1):** the search pill and fare rows, one step lighter than the page.
- **Ticket (#161513 on #F4F1EA):** the boarding pass. In dark mode it flips to a bone paper pass with black print, so it still reads as the one object on the page.
- **Primary (#FF5A1F):** signal orange with near-black text: the Search button, the chosen fare, the stamp, the plane. Nothing else is orange.
- **Ink-muted (#5F5A52):** captions and field labels.

## Typography

Archivo at 800 for the headline and the airport codes, set tight. Archivo regular for text. IBM Plex Mono, small and letter-spaced, for every printed field on the pass: gate, seat, times, flight numbers, field labels in the search pill.

## Layout

Two columns on wide screens: headline, copy and route chips on the left; the pass on the right. The search pill runs the full width below both, and results stack under it. On a phone everything stacks: headline, chips, pass, then the pill becomes a rounded card with the fields in a two-column grid and a full-width Search button.

## Elevation & Depth

Flat. The pass is a solid dark slab with no shadow; the tear line, its two round notches cut in the page colour, and the barcode do the work. Fare rows sit on 1px hairlines.

## Shapes

20px corners on the pass and cards, full pills for the search bar, chips and buttons. Round notches on the perforation.

## Motion

Quick and mechanical, with a soft settle. Codes flip one letter at a time from left to right. A dashed arc draws itself between the codes and a small plane flies along it on a loop. The swap button turns half a circle. Search spins, then fares slide up one after another; choosing one drops a stamp onto the pass.

## Components

Boarding pass: carrier and flight line, two big codes with cities, the arc, three time fields, a perforated tear line, a stub with gate, seat, group and boarding time, and a barcode. Search pill: From, swap, To, Dates, Travellers and an orange Search button. Route chip. Fare row with times, carrier, stops, price and a Choose button.

## Do's and Don'ts

- Do keep orange for the actions and the chosen state only.
- Do print data on the pass in mono capitals with labels above values.
- Don't add photos of destinations; the codes are the picture.
- Don't put a shadow or a gradient on the pass.
