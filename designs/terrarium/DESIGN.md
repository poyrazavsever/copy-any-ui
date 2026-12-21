---
version: alpha
name: Terrarium
description: An airy plant-care look on a soft aqua-mint backdrop, with white rounded screens, pale mint and cream tiles, hand-drawn plants and little flower strips, and one warm orange for whatever is selected.
colors:
  canvas: "#E2F5EF"
  surface: "#FFFFFF"
  surface-soft: "#EAF7F2"
  cream: "#FBF3E2"
  ink: "#22313A"
  ink-muted: "#56666C"
  primary: "#F28A2C"
  on-primary: "#2A1606"
  accent: "#3E9F64"
  accent-sky: "#BFEDE6"
  hairline: "#D3EAE2"
  error: "#B23A24"
  canvas-dark: "#0E1C1A"
  surface-dark: "#162724"
  on-dark: "#E5F2EE"
  primary-dark: "#F5A04A"
  on-primary-dark: "#2A1606"
  error-dark: "#FF8B78"
typography:
  display-lg:
    fontFamily: Urbanist
    fontSize: 56px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Urbanist
    fontSize: 21px
    fontWeight: 700
    lineHeight: 1.2
  body-md:
    fontFamily: Urbanist
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: Urbanist
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.2
  code:
    fontFamily: DM Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 16px
  lg: 28px
  full: 9999px
spacing:
  sm: 8px
  md: 14px
  lg: 24px
motion:
  fast:
    duration: 180ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.4, 1)
  base:
    duration: 340ms
    timingFunction: cubic-bezier(0.34, 1.3, 0.64, 1)
  slow:
    duration: 640ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 36px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 36px
    padding: 0 16px
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 14px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 34px
    padding: 0 14px
    typography: "{typography.label}"
  input:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 0 16px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A plant-care app shown as three white screens floating on a pale aqua-to-mint backdrop: today's tasks with a week strip, the garden with the weather and a grid of plants, and a scanner that identifies a plant inside corner brackets. Each screen has a mint wash at the top and a strip of small orange and yellow flowers. Fresh, rounded and friendly; one warm orange marks the selected day, the active chip and the main action.

## Colors

- **Canvas (#E2F5EF):** soft mint, washing up to aqua (#BFEDE6) at the top; deep green-black (#0E1C1A) in dark mode.
- **Surface (#FFFFFF):** the screens. Tiles inside are pale mint (#EAF7F2) or cream (#FBF3E2), alternating.
- **Ink (#22313A):** dark slate for headings and the big temperature; muted slate (#56666C) for latin names and sub lines.
- **Primary (#F28A2C):** the warm orange for the selected day pill, the active chip and progress fills, with deep brown text (#2A1606) on it so labels stay readable.
- **Accent (#3E9F64):** leaf green for the Add pill, done checks and plant foliage.
- **Flowers:** peach (#F7B27A), orange (#F59A3B) and butter yellow (#F6D46B), only in illustrations.

## Typography

Urbanist throughout, a soft geometric sans: 700 at 56px for the temperature, 700 at 21px for screen headings, 600 at 12px for chips and labels, 500 at 14px for body. DM Mono at 11px for percentages and dates in the strip.

## Layout

Three screens side by side from 56rem (tasks, garden, scanner), stacked on phones with the page scrolling. Screens have 20px of inner padding, 28px corners, and 24px between them. Inside: a week strip of six day pills, chips in a scrolling row, task cards in a single column and plants in a two-column grid.

## Elevation & Depth

Screens sit on a very soft, wide mint-tinted shadow so they read as floating phones; tiles and cards inside are flat, separated only by their tint. The scanner screen is mint all the way down.

## Shapes

28px screen corners, 16px cards and tiles, full pills for chips, days and buttons, rounded progress bars. Illustrations use round, soft shapes with no outlines.

## Motion

Gentle and a little bouncy. The orange day pill slides between days with a soft overshoot and the task list refills with a stagger. Watering a task fills its bar to 100%, turns the button into a green check and shows a toast. Flowers in the strips sway on a slow loop, the sun turns slowly and droplets fall from the can. Scanning pulls the corner brackets in, sweeps a line down the plant and slides the result card up.

## Components

Day pill: weekday over a mono date; selected is solid orange with deep brown text. Chip: white pill with a small icon; active is orange. Task card: tinted 16px card with title, sub line, a thin progress bar with percentage, an illustrated tool and a round action button. Plant tile: tinted tile with a drawn plant, name and latin name. Scanner: four corner brackets, a sweep line and a white result card.

## Do's and Don'ts

- Do keep orange for the one selected thing in each group.
- Do draw plants as flat, rounded shapes in two or three greens.
- Do keep plenty of white and mint around content; the look is airy.
- Don't use photos or realistic textures; illustrations stay flat.
- Don't add borders to tiles; their tint is enough.
