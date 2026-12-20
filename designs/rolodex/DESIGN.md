---
version: alpha
name: Rolodex
description: A warm, paper-white onboarding system with a literary serif, plain grotesk text and one ember-orange line that carries data from source to list.
colors:
  canvas: "#F4F2EE"
  surface: "#FBFAF8"
  surface-soft: "#EEEBE5"
  ink: "#1C1A17"
  ink-muted: "#67625B"
  primary: "#C4501C"
  on-primary: "#FFFFFF"
  accent: "#E8692F"
  hairline: "#E3DFD8"
  error: "#B3261E"
  canvas-dark: "#161412"
  on-dark: "#EDEAE4"
  primary-dark: "#F07A45"
  on-primary-dark: "#1A0D06"
  error-dark: "#FF7B66"
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 36px
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: -0.01em
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Red Hat Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 16px
spacing:
  sm: 8px
  md: 14px
  lg: 24px
motion:
  fast:
    duration: 140ms
    timingFunction: ease-out
  base:
    duration: 280ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 38px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: 0 1px 2px rgba(28,26,23,0.05), 0 8px 24px rgba(28,26,23,0.05)
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.sm}"
    height: 38px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The onboarding step of a personal CRM. A two-pane card on warm off-white: on the left, a literary serif heading, plain instructions and the accounts to connect; on the right, a diagram that shows what connecting does. Data flows down one ember-orange line, from the sources into a list of real people. For sign-up flows, setup wizards and any screen that has to explain where data goes.

## Colors

- **Canvas (#F4F2EE):** warm paper grey, the page behind the card.
- **Surface (#FBFAF8):** the card itself, barely lighter, so it reads as a sheet, not a box.
- **Ink (#1C1A17):** a soft black; muted text is a warm grey that still passes 4.5:1.
- **Primary (#C4501C):** ember orange for the one action on the screen and the data line.
- **Accent (#E8692F):** a lighter ember for counts and the flow pulse.

## Typography

Newsreader for headings: a book serif, set large and regular weight, never bold. Hanken Grotesk for everything you read and press. Red Hat Mono for counts, step numbers and email addresses.

## Layout

Two panes inside one card. The left pane is a narrow column of instructions, rows and one button; the right pane is a diagram on a slightly darker tint. On small screens the panes stack: instructions first, diagram after.

## Elevation & Depth

The card sits on the canvas with a hairline and a soft, wide shadow. Inside, rows and pills use hairlines only. Nothing else floats.

## Shapes

Gentle: 6px on buttons and tags, 10px on rows and pills, 16px on the card. Avatars are circles.

## Motion

Lively and purposeful. When a source connects, its count ticks up, a pulse travels down the orange line, and new people slide into the list one by one. Buttons squash slightly when pressed.

## Components

Connection rows with a glyph tile, a name, a one-line explanation and a status: a green "Connected" tag or an outlined "Connect" button. A privacy note in a tinted box with a lock. Source pills with an orange count chip. A people list with avatar, name, role and a small status tag.

## Do's and Don'ts

- Do keep orange for the action and the data line; status tags use neutral tints.
- Do show real numbers on every source.
- Don't use real service logos; use plain glyph tiles.
- Don't bold the serif heading.
