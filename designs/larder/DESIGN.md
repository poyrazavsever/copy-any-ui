---
version: alpha
name: Larder
description: A retro-bold cookbook look. Cream, bottle-green and sunshine-yellow panels sit on a dark brown frame, the green ones covered in a faint doodle pattern, with a chunky soft serif whose italic words turn orange-red and drawn food breaking out of the panels.
colors:
  canvas: "#FBF6EA"
  surface: "#FFFCF3"
  surface-soft: "#F3EAD5"
  ink: "#3A2A22"
  ink-muted: "#6B5849"
  primary: "#1F5A45"
  on-primary: "#FBF6EA"
  accent: "#E5502A"
  sun: "#F6D23C"
  on-sun: "#3A2A22"
  frame: "#3A2A22"
  doodle: "#2E6E56"
  hairline: "#E6DCC6"
  error: "#B8361A"
  canvas-dark: "#1A1411"
  on-dark: "#F3EADA"
  primary-dark: "#F6D23C"
  on-primary-dark: "#2A1E17"
  error-dark: "#FF8B6B"
typography:
  display-lg:
    fontFamily: Fraunces
    fontSize: 42px
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: -0.02em
  headline:
    fontFamily: Fraunces
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.1
  body-md:
    fontFamily: Figtree
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Figtree
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
rounded:
  sm: 10px
  md: 14px
  lg: 18px
  full: 9999px
spacing:
  gutter: 8px
  sm: 10px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.4, 1)
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.34, 1.3, 0.64, 1)
  slow:
    duration: 620ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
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
  button-icon:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 40px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  chip:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.on-sun}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
---

## Overview

A recipe page for a playful cookbook site. The page is cut into rounded panels on a dark brown frame, like a printed menu board: a bottle-green title panel covered in faint doodles, a sunshine-yellow ingredients panel and a cream method panel. Headlines are a chunky soft serif with one or two words in italic orange-red (yellow on green), and drawn food, here a blistered flatbread on a board, breaks out over the panel edge. Appetising and retro-bold.

## Colors

- **Frame (#3A2A22):** dark chocolate brown between panels, the 8px gutters that hold the layout together. Also the ink colour on cream and yellow.
- **Bottle green (#1F5A45):** the title panel and primary pills, covered in a lighter green doodle line pattern (#2E6E56). Cream text on it.
- **Sun (#F6D23C):** the second panel colour, for ingredients; brown text on it.
- **Cream (#FBF6EA):** page and method panel.
- **Accent (#E5502A):** italic accent words on cream, the small round icon buttons, step numbers and the running timer.
- **Dark mode:** the frame goes near-black (#0F0B09), cream panels turn espresso (#221A15) with cream text, green and yellow deepen slightly, primary becomes the yellow.

## Typography

Fraunces 700 for headlines, tight (-0.02em) and big (42px on wide frames, 30px on phones); the accent words are the same face in italic. Fraunces also sets step numbers, the servings count and the timer. Figtree for body (14px), small bold labels (12px, uppercase meta headings with 0.08em tracking) and ingredient names. DM Mono only for the timer seconds caption.

## Layout

A grid of panels on the brown frame with 8px gutters. Wide frames: the green title panel spans the top; ingredients (yellow) and method (cream) sit side by side below, each scrolling on its own. Phones: the panels stack in one column and the page scrolls. The flatbread overhangs the title panel's bottom right corner.

## Elevation & Depth

No shadows on panels; the frame does the separating. The drawn food casts one flat brown shadow ellipse. Cook mode lifts nothing; it replaces the panel content.

## Shapes

18px corners on panels, full pills for buttons and the servings stepper, 40px round icon buttons, round tick boxes for ingredients.

## Motion

Warm and a little bouncy. The doodle pattern drifts very slowly; steam curls up off the flatbread in a loop. Changing servings rolls every quantity; ticking an ingredient fills the circle and strikes the line. Cook mode slides each step in from the side, the progress segments fill, and a timed step counts down with a draining ring.

## Components

Title panel: wordmark and nav, headline with an italic accent, a row of meta columns, a cream pill plus a round orange icon button. Ingredient row: round tick, name, quantity aligned right. Servings stepper: brown outline pill with minus, count, plus. Step row: orange Fraunces numeral, text, a yellow timer chip on timed steps. Cook mode: one step large, segments, back and next pills, timer.

## Do's and Don'ts

- Do keep accent words to one or two per headline, in italic.
- Do let food art overlap panel edges; it is what makes the layout feel alive.
- Don't add drop shadows or gradients to panels.
- Don't use the doodle pattern on yellow or cream panels; it belongs to green.
