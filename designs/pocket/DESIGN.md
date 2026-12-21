---
version: alpha
name: Pocket
description: A playful pastel-lavender app-launch look with deep plum type, an electric violet button and butter-yellow highlights, built around a rounded phone that bounces between screens.
colors:
  canvas: "#EEE9FF"
  surface: "#FFFFFF"
  surface-soft: "#E2DAFB"
  ink: "#1E1036"
  ink-muted: "#55476F"
  primary: "#6A3DF5"
  on-primary: "#FFFFFF"
  accent: "#FFE27A"
  on-accent: "#1E1036"
  success: "#1F8A5B"
  hairline: "#D8CEF5"
  error: "#C8323F"
  canvas-dark: "#150C28"
  on-dark: "#F1ECFF"
  primary-dark: "#A68BFF"
  on-primary-dark: "#1A0B3D"
  error-dark: "#FF8C96"
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 52px
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: -0.035em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.55
  label:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: 700
    lineHeight: 1.3
  code:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 12px
  md: 18px
  lg: 28px
  phone: 44px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 180ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.64, 1)
  slow:
    duration: 720ms
    timingFunction: cubic-bezier(0.34, 1.3, 0.64, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 22px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.md}"
    height: 52px
    padding: 0 18px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: 0 1px 2px rgba(30, 16, 54, 0.06), 0 18px 40px -18px rgba(30, 16, 54, 0.22)
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 36px
    padding: 0 14px
  input:
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 18px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The launch hero of a friendly budgeting app. A soft lavender page, a big heavy headline in deep plum, and next to it a rounded phone that bounces from one app screen to the next: an overview with a ring chart, a list of spending, a savings goal. Little white chips pop out around the phone ("Coffee −€3.40", "Goal reached") and bob gently, so the page feels alive and cheerful without being loud. Good for consumer apps, fintech launches and waitlists.

## Colors

- **Canvas (#EEE9FF):** pastel lavender; deep aubergine (#150C28) in dark mode.
- **Surface (#FFFFFF):** the phone screen, chips and the email field.
- **Ink (#1E1036):** deep plum for headlines and the phone's bezel; muted plum (#55476F) for body text.
- **Primary (#6A3DF5):** electric violet for the main button, the ring chart and the active dot.
- **Accent (#FFE27A):** butter yellow, used as a highlight band behind one word of the headline, the disc behind the phone and the goal bar. Always with plum text on top.

## Typography

Plus Jakarta Sans throughout. Extra bold, tightly tracked display for the headline; medium body; bold labels on buttons and chips. JetBrains Mono only for small amounts inside the phone.

## Layout

Two columns on wide screens: copy, store buttons, email field and rating on the left; the phone on a yellow disc on the right with chips around it. On phones the copy comes first and the phone follows, centred, with the chips tucked against its sides.

## Elevation & Depth

The phone has a thick plum bezel and one soft, low plum shadow. Chips carry a small two-layer shadow. Nothing else is raised; inside the phone everything is flat with hairlines.

## Shapes

28px cards, 44px phone corners, full pills for buttons, chips, the email field and the slider dots. Store buttons are rounded rectangles (18px) so they read as badges, not pills.

## Motion

Springy and bouncy, with a small overshoot on everything. The phone slides between screens on the base spring; the ring chart sweeps in, spending rows pop in one by one and the goal bar fills each time a screen arrives. Chips pop in with an overshoot, bob, and pop out on a loop. The email field shakes when the address is wrong and morphs into a sent state when it's right.

## Components

Store button: dark plum badge with a lucide glyph, a small caption and a platform name ("iPhone", "Android"). Never another company's logo or store name. Phone: plum bezel, island notch, three swipeable screens and pill dots. Chip: white pill with a tinted icon, label and amount. Email pill: field and violet button in one pill, morphing into a check and the address.

## Do's and Don'ts

- Do keep one butter-yellow highlight per screen.
- Do let the phone move on its own, but stop it the moment someone hovers or swipes.
- Don't use coloured glows; the yellow disc is a flat shape.
- Don't put more than three chips around the phone.
