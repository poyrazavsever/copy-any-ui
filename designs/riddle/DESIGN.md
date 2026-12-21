---
version: alpha
name: Riddle
description: A deep teal one-question-at-a-time survey with cream type, coral answers, lettered options you pick from the keyboard and questions that slide up and down like a scroll of cards.
colors:
  canvas: "#0F3B3A"
  surface: "#134645"
  surface-soft: "#1A5250"
  ink: "#F6F0E3"
  ink-muted: "#B5C4BC"
  primary: "#FF7A59"
  on-primary: "#2A0E05"
  accent: "#F2C46D"
  hairline: "#2A5C5A"
  error: "#FF8A7A"
  canvas-light: "#F6F0E3"
  card-light: "#FFFBF2"
  on-light: "#0F3B3A"
  on-light-muted: "#4D6563"
  hairline-light: "#DCD3C0"
  primary-light: "#BC4526"
  on-primary-light: "#FFFFFF"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Epilogue
    fontSize: 34px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.02em
  body-md:
    fontFamily: Epilogue
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Epilogue
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Reddit Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 12px
  lg: 16px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 40px
motion:
  fast:
    duration: 130ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1)
  base:
    duration: 260ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 42px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 42px
    padding: 0 16px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 46px
    padding: 0 12px
  input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: 0px
    height: 52px
    padding: 0
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A product feedback survey that asks one thing at a time. Deep teal fills the screen, the question is set large in cream, and the answers sit under it as lettered rows you can click or pick from the keyboard. It should feel like a conversation with a form, not a form: one question, one answer, on to the next.

## Colors

- **Canvas (#0F3B3A):** deep teal, the whole screen; in light mode cream (#F6F0E3) with teal ink.
- **Surface (#134645):** answer rows and the summary list.
- **Ink (#F6F0E3):** questions and answers; muted sage (#B5C4BC) for helper text.
- **Primary (#FF7A59):** coral for the chosen answer, its key letter, the OK button and the progress bar. In light mode a deeper coral (#BC4526).
- **Accent (#F2C46D):** a warm yellow, only on the rating's top scores.

## Typography

Epilogue, semibold and tight for questions; regular for answers and helper text. Reddit Mono for the question number, key letters, counts and keyboard hints.

## Layout

A thin progress bar across the top, a slim header with the count, then the question in a column up to 36rem wide, left aligned with generous space. On wide screens a slowly turning badge with the current number fills the right side. Up and down buttons sit bottom right. On phones the rating becomes two rows of five.

## Elevation & Depth

Flat. Answer rows are outlined surfaces; the chosen one fills with a coral tint. Nothing casts a shadow.

## Shapes

12px corners on answers and buttons, 6px square key letters, a 2px underline for the text answer, full pills for the progress bar.

## Motion

Lively and directional. Going forward, the question slides up and out while the next rises in; going back reverses it. A chosen answer blinks twice to confirm before the survey moves on. The OK button pops in as soon as an answer is valid. The progress bar fills on each step. The end screen lists your answers one after another, and Submit lands on a check.

## Components

Choice row: key letter, label, check when chosen. Rating: ten numbered keys with end labels. Text answer: a large underlined field with a counter. OK button: coral, with an "Enter ↵" hint. Summary: question and answer pairs with Edit links.

## Do's and Don'ts

- Do keep one question on screen at a time.
- Do let every answer be picked from the keyboard: letters, numbers, Enter, arrows.
- Don't fill the screen with coral; it marks the chosen answer and the next step.
- Don't ask more than five questions in one go.
