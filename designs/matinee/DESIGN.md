---
version: alpha
name: Matinee
description: A deep navy cinema booking screen set inside a bright blue backdrop, with a 24px rounded window, a row of date tiles, a curved screen line over a grid of small rounded seats and one clean medium-blue for everything you pick.
colors:
  canvas: "#0B1A33"
  surface: "#13284A"
  surface-soft: "#1A3258"
  ink: "#EEF3FF"
  ink-muted: "#93A6C8"
  primary: "#2F6FED"
  on-primary: "#FFFFFF"
  seat: "#203A63"
  seat-taken: "#0F2140"
  backdrop: "#2D6BE0"
  hairline: "#22395E"
  error: "#FF7D7D"
  canvas-light: "#EEF3FC"
  card-light: "#FFFFFF"
  on-light: "#0B1A33"
  on-light-muted: "#4A5D80"
  hairline-light: "#D3DDEF"
  primary-light: "#2457D6"
  on-primary-light: "#FFFFFF"
  error-light: "#C62E2E"
typography:
  display-lg:
    fontFamily: Outfit
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.01em
  body-md:
    fontFamily: Outfit
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Outfit
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
  code:
    fontFamily: DM Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 5px
  md: 10px
  lg: 24px
  full: 9999px
spacing:
  sm: 6px
  md: 12px
  lg: 24px
motion:
  fast:
    duration: 150ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 0 28px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 12px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 28px
    padding: 0 12px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The seat picker of an independent cinema's booking site. A deep navy window with 24px corners sits on a bright blue backdrop. Across the top, a slim bar of chips and a row of seven date tiles; below, the film card with its poster, showtimes and your tickets on the left, and on the right a thin curved screen line over a grid of small rounded seats. Cool, all blue, quiet: the only bright thing is what you choose.

## Colors

- **Canvas (#0B1A33):** the window, deepening slightly to #0E2344 at the bottom; the backdrop around it is bright blue (#2D6BE0) in light mode and near-black navy (#06101F) in dark.
- **Surface (#13284A):** date tiles, time chips and ticket rows, with 1px hairlines (#22395E).
- **Seat (#203A63):** available seats; taken seats sink to #0F2140 with a fine diagonal hatch.
- **Primary (#2F6FED):** the selected date, selected seats, the time outline and the Buy pill, always with white text.
- **Ink (#EEF3FF) and muted (#93A6C8):** titles and secondary details.

## Typography

Outfit, a clean geometric sans: 700 for the film title and the total, 500 for labels, 400 for the synopsis. DM Mono, small and letter-spaced, for row letters, seat numbers and the screen label.

## Layout

Wide: two columns under the date row, the film card and checkout on the left (about 45%), the seat map on the right. Phone: the poster shrinks to a thumbnail beside the title, the synopsis hides, and the seat map, tickets and total stack below it; the seat grid scales to the width.

## Elevation & Depth

Flat. Depth comes from the navy steps (canvas, surface, seat) and from a faint blue light that falls from the curved screen line onto the first rows.

## Shapes

24px window, 10px tiles and cards, 5px seats, full pills for Buy and the top chips.

## Motion

Calm and precise. The selected date slides between tiles, seats re-seed with a soft fade when the showing changes, a picked seat pops, a taken seat shakes, ticket rows slide in and out, and the total rolls to its new value. Booking turns the checkout into a ticket stub that rises into place.

## Components

Date tile: weekday small, day number large. Showtime chip: surface fill, blue outline when chosen. Seat: 5px rounded square, number inside when selected. Ticket row: row letter, seat, price, remove. Buy: medium-blue pill.

## Do's and Don'ts

- Do keep everything in the blue family; no gold, no red curtains.
- Do keep taken seats readable as taken by texture, not just colour.
- Don't add glows to seats or buttons; only the screen casts light.
- Don't use real films, studios or posters; the poster is drawn shapes.
