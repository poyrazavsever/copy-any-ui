---
version: alpha
name: Wavelength
description: A near-black three-panel podcast player with one cream chapters panel, a lime play button and a queue colour-coded by show in orange, sky, pink and violet. Clean sans, small mono timestamps, playful colour on a calm dark ground.
colors:
  canvas: "#15161A"
  surface: "#1E2026"
  surface-soft: "#272930"
  ink: "#F4F2EC"
  ink-muted: "#9C9EA7"
  primary: "#C8E65A"
  on-primary: "#15161A"
  accent: "#F58A4B"
  accent-sky: "#6FB7F2"
  accent-pink: "#F07AA8"
  accent-violet: "#A98BF5"
  cream: "#F3EFE3"
  cream-ink: "#1B1C20"
  hairline: "#2C2E35"
  error: "#FF7A6B"
  canvas-light: "#E9E6DC"
  on-light: "#16171B"
  primary-light: "#4D6110"
  on-primary-light: "#F7F6EF"
  error-light: "#B8322A"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.02em
  title-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.25
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  cover:
    fontFamily: Anton
    fontSize: 30px
    fontWeight: 400
    lineHeight: 0.95
  code:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.08em
rounded:
  sm: 8px
  md: 12px
  lg: 20px
  full: 9999px
spacing:
  sm: 8px
  md: 14px
  lg: 24px
motion:
  fast:
    duration: 160ms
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
    height: 36px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.accent-sky}"
    rounded: "{rounded.full}"
    height: 26px
    padding: 0 12px
  input:
    rounded: "{rounded.full}"
    height: 34px
    padding: 0 14px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A podcast app's listening screen, laid out as three panels side by side on a near-black page: now playing, the up-next queue, and the chapters. The first two are dark slate; the chapters panel is cream, the one light thing on the page, because chapters are how you move through an episode. Colour is a code, not decoration: every show in the queue owns one hue (orange, sky, lime, pink, violet) and that hue marks its bar, its duration and its dot in the legend. For podcast players, audiobook apps and any media queue where order matters.

## Colors

- **Canvas (#15161A):** near-black page. In light mode a warm paper grey (#E9E6DC) with white panels.
- **Surface (#1E2026) and surface-soft (#272930):** the dark panels and the rows and chips inside them.
- **Cream (#F3EFE3):** only the chapters panel, with dark ink (#1B1C20) and white rows on it, in both modes.
- **Primary lime (#C8E65A):** the play button, the progress fill, the current chapter and the one big pill. Always with near-black text on it; as text on light grounds it darkens to olive (#4D6110).
- **Show colours:** orange (#F58A4B, also the cover art and chapter times), sky (#6FB7F2), pink (#F07AA8), violet (#A98BF5). Used for thin bars, durations and dots, never large fills except the cover.
- **Hairline (#2C2E35):** panel borders on dark.

## Typography

Inter throughout: bold 15px titles, 13px body, 600 labels. JetBrains Mono at 10px with wide tracking for timestamps, durations and the small caps captions above and under the panels. Anton only on the drawn cover art, condensed and tight.

## Layout

A caption row on top (lime mono left, grey mono right), then three equal panels with a numbered caption under each ("01 — Now playing"). Below them a bold two-line statement and a legend of the queue's show colours. Under about 760px the panels stack in a scroll and the right caption hides.

## Elevation & Depth

Flat. Panels are separated from the page by tone and a 1px hairline, never by shadow. The only lift is the lime play button pressing in.

## Shapes

20px panels, 12px rows and cover, full pills for chips and the queue button, a 3px rounded bar at the left of each queue row, round 22px arrow on the current chapter.

## Motion

Quick and springy, on cubic-bezier(0.22, 1, 0.36, 1). Panels rise in one after another. While playing, the cover's waveform bars breathe and the clock ticks; the current-chapter highlight slides between rows instead of jumping; reordered queue rows hop into place; the speed chip's value flips; the sleep timer counts down in mono.

## Components

Now playing: cover, title, show, a thin lime scrubber with mono times, skip back 15 / play / skip 30, three chips (speed, chapters, sleep). Queue row: colour bar, title, show, coloured duration, move up/down. Chapter row: orange mono time, title, lime arrow when current. Sleep card: black block at the bottom of the chapters panel.

## Do's and Don'ts

- Do give each show one colour and use it in the same three places.
- Do keep the cream panel for chapters only.
- Don't use lime as a text colour on cream or white; use olive.
- Don't add gradients or glows to the dark panels; tone and hairlines do the work.
