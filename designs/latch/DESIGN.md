---
version: alpha
name: Latch
description: A near-black sign-in look on a fine dot grid, with big white mono digits in square cells and a single acid green that only appears when something succeeds.
colors:
  canvas: "#0A0A0B"
  surface: "#141416"
  surface-soft: "#1D1D20"
  ink: "#F4F4F2"
  ink-muted: "#9A9AA2"
  primary: "#F4F4F2"
  on-primary: "#0A0A0B"
  accent: "#B8FF3B"
  on-accent: "#0A0A0B"
  hairline: "#2A2A2E"
  error: "#FF5A5F"
  canvas-light: "#F6F5F1"
  on-light: "#111113"
  primary-light: "#111113"
  on-primary-light: "#F6F5F1"
  error-light: "#C8202C"
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 44px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.03em
  body-md:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.55
  label:
    fontFamily: Manrope
    fontSize: 13px
    fontWeight: 700
    lineHeight: 1.3
  digit:
    fontFamily: DM Mono
    fontSize: 30px
    fontWeight: 500
    lineHeight: 1
  code:
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 8px
  md: 12px
  lg: 20px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 280ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.65, 0, 0.35, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 46px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 46px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 28px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  input:
    rounded: "{rounded.md}"
    height: 46px
    padding: 0 14px
  digit-cell:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 60px
    typography: "{typography.digit}"
  badge:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.full}"
    padding: 2px 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The second step of a sign-in: "Check your phone". A near-black page with a faint dot grid, one dark card, six square cells for a code and nothing else asking for attention. Digits are big and white, set in a mono face so they line up like a lock's tumblers. The only colour is acid green, and it only shows up when the code is right; a wrong code turns red and shakes. For authentication, two-factor prompts, device pairing and confirmation steps.

## Colors

- **Canvas (#0A0A0B):** almost black, with a dot grid at low opacity. In light mode a paper white (#F6F5F1) with grey dots.
- **Surface (#141416) and surface-soft (#1D1D20):** the card and the digit cells.
- **Ink (#F4F4F2):** digits and headings; muted grey (#9A9AA2) for help text.
- **Primary (#F4F4F2):** the main button is white with black text in dark mode and ink with white text in light mode.
- **Accent (#B8FF3B):** acid green, reserved for success: the sweep across the cells, the check and the signed-in badge. Always under black text or icons.
- **Error (#FF5A5F):** cell outlines and the message after a wrong code.

## Typography

Manrope for everything written: bold, tightly tracked headings, medium body. DM Mono for the digits (30px), the resend timer and the phone number, so numbers sit on a grid.

## Layout

Two columns on wide screens: a heading and three short security notes on the left, the card on the right. On phones the card comes first under a short heading and the notes follow. Six cells in one row with a small gap and a wider gap after the third, reading as two groups of three.

## Elevation & Depth

Flat. The card is a 1px hairline box one step lighter than the canvas. Cells are one more step lighter. Focus is a 2px ring, not a shadow.

## Shapes

12px corners on cells, inputs and buttons; 20px on the card; a circle for the resend ring and the success check.

## Motion

Short and mechanical. Each digit drops into its cell; the caret blinks in the active cell. A wrong code shakes the row and turns it red. A right code sweeps green across the cells from left to right, the row folds into a green check, and the card turns into the signed-in state. The resend ring drains once a second over thirty seconds. Steps slide sideways.

## Components

Digit cell: square, mono digit, caret when active, red or green outline by state. Resend ring: a small circle that drains with a mono countdown inside, then becomes a "Resend code" button. Step header: two numbered steps joined by a hairline. Demo hint: a mono badge with the code to try.

## Do's and Don'ts

- Do accept paste of the whole code, backspace across cells and arrow keys.
- Do keep green for success only.
- Don't hide which number the code went to; show it masked, with a way to change it.
- Don't add glow to the green; it is loud enough flat.
