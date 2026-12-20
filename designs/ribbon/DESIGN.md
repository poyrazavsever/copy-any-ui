---
version: alpha
name: Ribbon
description: A hushed writing-app page in warm white, with a light serif headline, small black pills and a typewriter that types on its own sheet.
colors:
  canvas: "#FBFAF7"
  surface: "#F4F2EC"
  ink: "#1A1A1C"
  ink-muted: "#6E6A64"
  primary: "#1C1C1E"
  on-primary: "#FAFAF7"
  accent: "#B4412C"
  paper: "#FBFAF6"
  hairline: "#E6E3DC"
  error: "#B3261E"
  canvas-dark: "#121212"
  on-dark: "#ECEAE4"
  primary-dark: "#ECEAE4"
  on-primary-dark: "#151515"
  error-dark: "#FF7A6E"
typography:
  display-lg:
    fontFamily: Instrument Serif
    fontSize: 44px
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Courier Prime
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.35
rounded:
  sm: 6px
  md: 12px
  lg: 18px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 90ms
    timingFunction: ease-out
  base:
    duration: 360ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
  slow:
    duration: 720ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 34px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: none
  input:
    rounded: "{rounded.full}"
    height: 36px
    padding: 0 14px
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.code}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The landing page of a slow writing app. A warm white page with a lot of air, a small pill of navigation at the top, a light serif headline set over two lines, and one small black button. Below it sits a black typewriter, drawn in CSS, with a sheet of paper that types itself a letter. The page is quiet so the machine can be the only thing moving.

## Colors

- **Canvas (#FBFAF7):** warm white, the colour of a good envelope.
- **Surface (#F4F2EC):** the nav pill and quiet fills, barely off the canvas.
- **Ink (#1A1A1C):** soft black for type; muted text is a warm grey (#6E6A64).
- **Primary (#1C1C1E):** the black of the machine, used for the one button.
- **Accent (#B4412C):** ribbon red, only for the caret and the red half of the ribbon.
- **Paper (#FBFAF6):** the typed sheet stays paper-white in dark mode too; it is an object, not a surface.

## Typography

Instrument Serif at a regular weight for headlines: large, light and close-set. Inter for the subline, navigation and button. Courier Prime for anything typed on the sheet, so the paper reads like a real typescript.

## Layout

One centred column. Nav pill, product mark, headline, a two-line subline, one button, then the machine rising from the bottom edge and cropped by it. Everything is centred; nothing sits in a grid.

## Elevation & Depth

Flat page. Only the machine and the sheet have depth: a soft drop shadow under the paper, a light top edge on the body, chrome rims on the keys.

## Shapes

Pills for navigation and buttons. Round keys. The paper is a sharp rectangle.

## Motion

Calm and mechanical. Each letter lands with a short tick: the carriage steps left by one character, the matching key dips, a typebar flicks up. At the end of a line the carriage returns with a long ease and the paper feeds up a line. The caret blinks in ribbon red. Click the sheet and the visitor types instead.

## Components

Nav pill with four quiet links. A small dark pill button with an icon. The typewriter: platen with knobs, paper bail, type basket, four rows of round keys and a spacebar.

## Do's and Don'ts

- Do keep the headline light: regular weight, never bold.
- Do let the machine be the only animated thing after the page has entered.
- Don't add colour beyond ink and one ribbon red.
- Don't put cards or feature grids in the hero; it is one idea.
