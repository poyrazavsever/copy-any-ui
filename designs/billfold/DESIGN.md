---
version: alpha
name: Billfold
description: A playful dark wallet look with warm off-white type, a coral button and a fan of richly coloured payment cards that spring to the front, tilt under the pointer and roll their balances.
colors:
  canvas: "#0E0E10"
  surface: "#18181B"
  surface-soft: "#222226"
  ink: "#F3EEE7"
  ink-muted: "#A29C94"
  primary: "#FF6A4D"
  on-primary: "#1C0A05"
  accent: "#FFC2A8"
  success: "#7FD8A4"
  hairline: "#2A2A2F"
  error: "#FF7B7B"
  canvas-light: "#FBF8F4"
  on-light: "#1A1714"
  primary-light: "#C93C22"
  on-primary-light: "#FFFFFF"
  error-light: "#C42B2B"
typography:
  display-lg:
    fontFamily: Urbanist
    fontSize: 44px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.03em
  headline-md:
    fontFamily: Urbanist
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.2
  body-md:
    fontFamily: Urbanist
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: Urbanist
    fontSize: 13px
    fontWeight: 700
    lineHeight: 1.3
  code:
    fontFamily: Azeret Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 16px
  lg: 22px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.34, 1.36, 0.64, 1)
  slow:
    duration: 800ms
    timingFunction: cubic-bezier(0.34, 1.3, 0.64, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 52px
    padding: 0 24px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 44px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 14px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A pocket wallet for a money app. A dark, warm page with three payment cards fanned like they are tucked into a billfold: tap one and it springs to the front, hover it and it tilts toward the pointer. The balance rolls digit by digit like an odometer. Sending money is a friendly, bouncy little flow: pick a face, tap an amount on a keypad, press send and watch it land in your recent activity. Good for fintech, wallets, banking and payout screens.

## Colors

- **Canvas (#0E0E10):** near-black with a hint of warmth; warm white (#FBF8F4) in light mode.
- **Surface (#18181B):** the activity list and the keypad sheet.
- **Ink (#F3EEE7):** warm off-white text; muted taupe (#A29C94) for times and captions.
- **Primary (#FF6A4D):** coral for the send button and the active contact ring, with near-black text on top. In light mode a deeper coral (#C93C22) with white text.
- **Cards:** each card has its own rich colour (persimmon, deep teal, ink and brass). They are illustrations and stay the same in both modes.

## Typography

Urbanist throughout: bold and tight for the balance and headings, medium for body. Azeret Mono for card numbers, expiry dates and amounts in the list, so figures line up.

## Layout

Two columns on wide screens: balance and the card fan on the left, quick send and recent activity on the right. On phones the cards come first, then the send row, then the list. The keypad comes up as a sheet from the bottom of the frame.

## Elevation & Depth

Cards are physical: a soft dark shadow under each and a faint sheen that follows the pointer. Back cards sit higher, smaller and slightly rotated. The keypad sheet slides over a dimmed backdrop. Everything else is flat.

## Shapes

22px corners on cards and the sheet, full circles for avatars and keypad keys, full pills for buttons and amount chips.

## Motion

Springy and playful, with a clear overshoot. Cards spring to the front and settle; the front card tilts in 3D under the pointer. The balance rolls like an odometer when it changes. The eye button blurs every amount away and back. The sheet bounces up; the send button fills with progress, turns into a check, the balance rolls down and the new row slides into the list.

## Components

Payment card: gradient face, chip, contactless mark, issuer wordmark, masked number in mono. Balance: odometer digits with an eye toggle. Contact: round avatar with initials and a coral ring when picked. Keypad: twelve round keys, amount chips, and a full-width send button that shows progress.

## Do's and Don'ts

- Do keep coral for the one action that moves money.
- Do let every amount hide behind the eye button, including card numbers.
- Don't use real bank or network logos; issuers are invented wordmarks.
- Don't add glow under the cards; a dark shadow is enough.
