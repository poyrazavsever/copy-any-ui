---
version: alpha
name: Cue
description: A lush, illustrated jungle look for a study app, with a deep forest-green canvas framed by drawn leaves, vines and a teal river, a soft cream serif headline and clean white quiz cards with deep green pill buttons.
colors:
  canvas: "#1E4D2B"
  surface: "#245A33"
  surface-soft: "#2F6B3A"
  ink: "#F4F0DC"
  ink-muted: "#CBD5B4"
  primary: "#E8F5A8"
  on-primary: "#173D22"
  accent: "#F25C1F"
  accent-teal: "#3FA7A0"
  leaf: "#4C8B3F"
  lime: "#8DBF4A"
  card: "#FFFFFF"
  card-ink: "#173D22"
  hairline: "#2F6B3A"
  error: "#FF9F80"
  canvas-light: "#F3F1DE"
  on-light: "#173D22"
  primary-light: "#2F6B3A"
  on-primary-light: "#FFFFFF"
  error-light: "#B5370F"
typography:
  display-lg:
    fontFamily: Fraunces
    fontSize: 40px
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Fraunces
    fontSize: 30px
    fontWeight: 500
    lineHeight: 1.1
  body-md:
    fontFamily: Figtree
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: Figtree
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
  lg: 22px
  full: 9999px
spacing:
  sm: 8px
  md: 14px
  lg: 24px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.4, 1)
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.34, 1.25, 0.64, 1)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 42px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-ink}"
    rounded: "{rounded.full}"
    height: 42px
    padding: 0 20px
    borderWidth: 1.5px
    borderColor: "{colors.card-ink}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-ink}"
    rounded: "{rounded.md}"
    padding: 18px
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 26px
    padding: 0 10px
    typography: "{typography.label}"
  option:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-ink}"
    rounded: "{rounded.sm}"
    padding: 12px 14px
    borderWidth: 1.5px
    borderColor: "#CFDCC6"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A flashcard app for learning words, set inside a drawn jungle. A deep forest-green canvas is framed by layered leaves (monstera, palm fronds, long blades) in several greens, vines hang from the top, and a teal river runs along the bottom with a little canoe on it. In the middle: a two-line headline in a soft cream serif and a clean white study card. Friendly, illustrated and calm; the card is the only flat white thing on the page.

## Colors

- **Canvas (#1E4D2B):** deep forest green; warm cream (#F3F1DE) in light mode, where the jungle stays green.
- **Leaves:** #2F6B3A, #4C8B3F and lime #8DBF4A, layered dark at the back, light at the front.
- **River (#3FA7A0):** teal water with paler ripples (#8FD6CD).
- **Ink (#F4F0DC):** cream headline on green; deep green (#173D22) on the white card.
- **Primary (#E8F5A8):** pale lime for the streak panel and tags on the green canvas. Inside the card, buttons are deep green (#2F6B3A) with white text.
- **Accent (#F25C1F):** orange for the blurred streak blob, the canoe crew and wrong answers.

## Typography

Fraunces at weight 500 with soft, rounded serifs for the headline, the big card word and the streak number. Figtree for card text, options and buttons: 600 for labels, 500 for body. DM Mono at 11px for counts.

## Layout

A centred column: headline (two lines), then the study card at most 400px wide. From 48rem a pale lime streak panel sits to the left of the card. Leaves frame the left and right edges and shrink on phones; vines run along the top; the river and canoe sit behind the bottom of the card. The page scrolls if the frame is short.

## Elevation & Depth

Depth comes from the illustration: back leaves darker, front leaves lighter, the card on top. The card has a soft deep-green shadow; nothing else casts one.

## Shapes

16px card corners, 10px option rows, full pills for buttons, tabs and chips, a 3px rounded progress bar. Leaves are round-ended blades with a lighter midrib.

## Motion

Leaves and vines sway slowly from their stems, ripples drift along the river and the canoe bobs. The card flips in 3D on tap or Space. Got it and Again throw the card off to the right or left (also by swiping or the arrow keys) and the next one rises in. Choosing a quiz answer marks it green with a check or orange with a cross and the right one lights up. The progress bar fills on the slow token; the results card pops in with a short overshoot.

## Components

Study card: thin green progress bar with a count, Flip and Quiz tabs, a 3D flip card (word on the front, meaning and example on the back), Again (outlined) and Got it (deep green) pills. Option row: letter, text, outlined; selected-right is green-bordered on a pale green tint, wrong is orange. Results: known and to-review counts with two actions. Streak panel: pale lime, blurred orange blob behind a big serif number.

## Do's and Don'ts

- Do keep leaves on the edges; the headline and card need clear green around them.
- Do keep the card white with deep green text in both modes.
- Do use the cream serif only for headlines and the card word.
- Don't use emoji or stock icons for the jungle; draw it.
- Don't add colour to the card beyond green and the orange wrong state.
