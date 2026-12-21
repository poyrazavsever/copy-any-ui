---
version: alpha
name: Waypoint
description: An editorial travel-journal look in cream paper and forest green, with a soft serif, mono times and terracotta marks, built around a day-by-day itinerary and a hand-drawn coastline map.
colors:
  canvas: "#F4EFE4"
  surface: "#FBF8F1"
  surface-soft: "#EAE3D3"
  ink: "#1F3D2B"
  ink-muted: "#55644F"
  primary: "#1F3D2B"
  on-primary: "#F4EFE4"
  accent: "#C8553D"
  accent-ink: "#A8432E"
  sea: "#D6E2D6"
  hairline: "#DCD3C0"
  error: "#B3261E"
  canvas-dark: "#0F1D15"
  on-dark: "#EDE6D6"
  primary-dark: "#B9D6C1"
  on-primary-dark: "#0F1D15"
  error-dark: "#FF8A7A"
typography:
  display-lg:
    fontFamily: Fraunces
    fontSize: 42px
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Fraunces
    fontSize: 20px
    fontWeight: 500
    lineHeight: 1.2
  body-md:
    fontFamily: Karla
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Karla
    fontSize: 13px
    fontWeight: 700
    lineHeight: 1.3
  code:
    fontFamily: Spline Sans Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 4px
  md: 6px
  lg: 10px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 200ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 1100ms
    timingFunction: cubic-bezier(0.65, 0, 0.35, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 40px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 18px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A trip itinerary that reads like a well-kept travel journal. Cream paper, forest-green ink, a soft serif for place names and a mono face for times. On one side a vertical timeline of the day's legs (train, walk, ferry, a place to sleep); on the other a hand-drawn coastline where the day's route draws itself in. It is calm and editorial: no photos, no badges shouting, just the route and the times. For travel planners, booking confirmations, tour pages and delivery tracking.

## Colors

- **Canvas (#F4EFE4):** cream paper; deep forest (#0F1D15) in dark mode.
- **Surface (#FBF8F1):** the map panel and open legs.
- **Ink and primary (#1F3D2B):** forest green for text, the route line, the filled part of the timeline and the main button.
- **Accent (#C8553D):** terracotta for the current leg, the selected segment on the map and the pulse at "now". Darker terracotta (#A8432E) when it is text.
- **Sea (#D6E2D6):** a pale sage for water on the map, with fine wave lines.

## Typography

Fraunces at medium weight for the trip title, day titles and town names on the map (italic on the map). Karla for body and labels. Spline Sans Mono for times, durations and booking references, so columns of times line up.

## Layout

A header with the trip title, a short summary line and a share button, then four day tabs. Below, two columns: the timeline on the left, the map on the right. On phones the map sits above the timeline and the tabs scroll sideways if they need to.

## Elevation & Depth

Flat, like paper. The map lives in a 1px hairline panel; legs are rows divided by space, not boxes. Opening a leg reveals its details in place behind a hairline, never in a floating card.

## Shapes

6px corners on panels and tickets, full pills for day tabs, chips and buttons, circles for stops and leg icons.

## Motion

Calm and unhurried. Switching days draws the route in along the coast, stop by stop, while the timeline rows rise in. The progress line fills down to the current leg and a terracotta dot pulses there. Opening a leg unfolds its details and lights up its segment on the map. A small boat crosses the strait on the current ferry leg and the sea lines drift slowly.

## Components

Day tab: pill with weekday and date, the active one in forest green. Leg row: circle icon, mono time, title, from and to, a duration chip; opens to show booking reference, platform or pier and a note. Map: coastline, island, sea lines, faint whole-trip route, the day's route in green, stops as small rings with serif labels.

## Do's and Don'ts

- Do keep times in mono and in 24-hour form.
- Do keep terracotta for "now" and for the selected leg.
- Don't use photos or stock icons for places; a name and a ring are enough.
- Don't box the legs; space and a single line carry the structure.
