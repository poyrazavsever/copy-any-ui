---
version: alpha
name: Strata
description: An infrastructure company's story wall on a white, ruled page, with tall solid-colour cards whose big initials are drawn from thin vertical lines.
colors:
  canvas: "#FFFFFF"
  surface: "#F6F6F5"
  surface-soft: "#EEEEEC"
  ink: "#0C0C0D"
  ink-muted: "#5E5E63"
  primary: "#0C0C0D"
  on-primary: "#FFFFFF"
  accent: "#3B37C8"
  teal: "#0E4B48"
  rust: "#A3401D"
  hairline: "#E7E7E4"
  error: "#C42B1C"
  canvas-dark: "#0A0A0B"
  on-dark: "#EDEDEE"
  primary-dark: "#EDEDEE"
  on-primary-dark: "#0A0A0B"
  error-dark: "#FF7A6B"
typography:
  display-lg:
    fontFamily: Inter Tight
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.03em
  body-md:
    fontFamily: Inter Tight
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Inter Tight
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 0px
  md: 0px
  lg: 0px
spacing:
  sm: 8px
  md: 16px
  lg: 40px
motion:
  fast:
    duration: 220ms
    timingFunction: ease-out
  base:
    duration: 600ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
  slow:
    duration: 720ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: 999px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The customer-stories row of an infrastructure company's landing page. A white page ruled with faint horizontal lines, and across it a row of tall, square-cornered cards in solid colours: indigo, near-black, deep teal, rust, plum, slate. Each card carries a customer's wordmark, a huge initial drawn from thin vertical lines, and one sentence about what that customer built. The row runs off the right edge, so there is always more to see. For developer and infrastructure products that want to look engineered and confident.

## Colors

- **Canvas (#FFFFFF):** white, with hairline rules (#E7E7E4) every 64px behind the cards.
- **Ink (#0C0C0D):** near-black for headings and buttons; muted text a neutral grey.
- **Primary (#0C0C0D):** round black buttons.
- **Card colours:** indigo (#3B37C8, shaded darker at the top), near-black (#151515), teal (#0E4B48), rust (#A3401D), plum (#4A2150), slate (#1E3858). One solid colour per card, white text on every one.

## Typography

Inter Tight everywhere: semibold and tightly tracked for headings and wordmarks, medium for the card sentence, regular for body. Geist Mono, small, for counters like "01 / 06".

## Layout

A title row with the section heading on the left and two round arrow buttons on the right. Below it, a full-bleed horizontal row of cards, about three visible at desktop width, snapping to the left edge. The next card is always cut off by the frame.

## Elevation & Depth

None. Cards are flat colour on a flat page; the ruled lines give the page its depth.

## Shapes

Square cards, no radius. Buttons are full circles. The line letters are drawn from 1.6px strokes on a 6px rhythm, dashed so they read as texture.

## Motion

Lively and precise. Cards slide in from the right with a short stagger. On hover, the lines inside a card start to rise, each at its own speed, the letter lifts a few pixels and flickers, and the story arrow nudges right. Arrows, drag and trackpad all move the row with smooth snapping. With reduced motion, the lines stay put and nothing slides.

## Components

Story cards: wordmark (glyph plus name) top-left, line-drawn initial filling the middle, sentence and "Read X's story" link at the bottom. Round outline arrow buttons that fill black on hover and fade when there is nothing more in that direction.

## Do's and Don'ts

- Do give each card a single colour and white text with good contrast.
- Do write each story as one concrete sentence with a number in it.
- Don't round the cards or add shadows.
- Don't use the line pattern anywhere but the big initial.
