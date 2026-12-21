---
version: alpha
name: Fixture
description: A dark slate live-score match centre, with a stadium-blue header, a big white score, hairline-bordered cards and periwinkle and sky blue for the two sides of every chart.
colors:
  canvas: "#14171C"
  surface: "#1C2026"
  surface-soft: "#232831"
  ink: "#F2F4F7"
  ink-muted: "#8D95A3"
  primary: "#7C8CF8"
  on-primary: "#0E1230"
  sky: "#5FB4F5"
  stadium: "#1B2B47"
  card-yellow: "#F5C542"
  sub-in: "#34C77B"
  rating-mid: "#F59E3A"
  hairline: "#2A2F37"
  error: "#F0555A"
  canvas-light: "#EEF1F5"
  card-light: "#FFFFFF"
  on-light: "#12151A"
  on-light-muted: "#5A6270"
  hairline-light: "#D9DEE5"
  primary-light: "#4152D6"
  on-primary-light: "#FFFFFF"
  error-light: "#C9343A"
typography:
  display-lg:
    fontFamily: Inter Tight
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Inter Tight
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.25
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 6px
  md: 12px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 20px
motion:
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  base:
    duration: 280ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 14px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 14px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
    shadow: none
  badge:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 20px
    padding: 0 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The match centre of a football live-score app. A dark slate dashboard under a stadium-blue header: competition and round, kick-off and ground, two clubs with round geometric crests, a big white score and the scorers in small grey text. Below, hairline-bordered cards: momentum, top stats, events and the line-up. Crisp, dense and calm even while the match is moving.

## Colors

- **Canvas (#14171C) and surface (#1C2026):** slate page and cards, split by 1px hairlines (#2A2F37). In light mode a cool grey page with white cards.
- **Stadium (#1B2B47):** the header fades from it into the canvas.
- **Periwinkle (#7C8CF8):** the home side in every chart, and the primary colour for actions and the active state.
- **Sky (#5FB4F5):** the away side.
- **Event colours:** yellow card #F5C542, red card #F0555A, sub on #34C77B; player ratings orange #F59E3A below 7, green above.
- **Ink (#F2F4F7):** white text; grey #8D95A3 for meta and labels.

## Typography

Inter Tight semibold for the score (40px, tight tracking) and card titles; Inter 13px for everything else, 12px medium for labels. JetBrains Mono for the match clock and minutes so they do not jitter.

## Layout

Header band across the top, then tabs. On wide frames the tab content sits on the left and a top-stats rail stays on the right. Facts holds the momentum chart and the event list; Statistics the full paired list; Line-up a pitch with both formations. Phones keep the same order in one column.

## Elevation & Depth

No shadows. Cards are lifted by a slightly lighter slate and a hairline border; the header is lifted by its blue gradient.

## Shapes

12px cards, full pills for tabs, leader values and the possession bar, round crests and player dots, 2px rounded event cards (yellow and red).

## Motion

Live, never noisy. The clock ticks, each new minute grows one momentum bar from the centre line, stats slide to their new values, and a goal flips the score digit, flashes a goal banner and slides the new event into the top of the list. Tabs cross-fade with a short rise. Hover or arrow through the momentum chart for a minute readout.

## Components

Score header with crests, scorers, live clock and a follow bell. Tabs as pills. Momentum chart: mirrored bars from a centre line, goal markers above. Stat row: paired values, the leader in a filled pill. Possession: one split pill bar. Event row: minute in the middle, home on the left, away on the right. Line-up: pitch lines, numbered dots, rating badges.

## Do's and Don'ts

- Do keep the two sides in periwinkle and sky everywhere, home first.
- Do use mono digits for the clock and minutes.
- Don't put glows on the score or gradients in cards; the header is the only gradient.
- Don't use real clubs, crests or players.
