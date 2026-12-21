---
version: alpha
name: Courier
description: A loud, neo-brutal delivery tracker. Sunshine yellow canvas, white cards with thick black outlines and hard offset shadows, chunky grotesque numbers and one tomato red for anything urgent.
colors:
  canvas: "#FFD60A"
  surface: "#FFFFFF"
  surface-soft: "#FFF3B0"
  ink: "#0A0A0A"
  ink-muted: "#4A4430"
  primary: "#0A0A0A"
  on-primary: "#FFD60A"
  accent: "#FF4F3A"
  hairline: "#0A0A0A"
  error: "#C8231B"
  canvas-dark: "#0B0B0B"
  on-dark: "#FFF6D6"
  muted-foreground-dark: "#C9C1A3"
  hairline-dark: "#3A3729"
  primary-dark: "#FFD60A"
  on-primary-dark: "#0A0A0A"
  error-dark: "#FF6B5A"
typography:
  display-lg:
    fontFamily: Bricolage Grotesque
    fontSize: 88px
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: -0.04em
  body-md:
    fontFamily: Bricolage Grotesque
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: Bricolage Grotesque
    fontSize: 13px
    fontWeight: 700
    lineHeight: 1.2
  code:
    fontFamily: Space Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 8px
  md: 14px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 120ms
    timingFunction: cubic-bezier(0.3, 0, 0, 1)
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1.25)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 18px
    typography: "{typography.label}"
    shadow: 3px 3px 0 #0A0A0A
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    borderWidth: 2px
    borderColor: "{colors.ink}"
    shadow: 3px 3px 0 #0A0A0A
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 18px
    borderWidth: 2px
    borderColor: "{colors.ink}"
    shadow: 5px 5px 0 #0A0A0A
  badge:
    rounded: "{rounded.full}"
    padding: 3px 10px
    borderWidth: 2px
    borderColor: "{colors.ink}"
  input:
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 14px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The order-tracking screen of a food delivery app that wants you to smile while you wait. A canvas of pure sunshine yellow, chunky white cards outlined in thick black with hard offset shadows, and numbers big enough to read across the kitchen. Nothing whispers: the arrival time is the headline, the scooter visibly moves, and when the food arrives a stamp slams onto the card.

## Colors

- **Canvas (#FFD60A):** sunshine yellow, edge to edge. Dark mode is near black (#0B0B0B), and the cards turn yellow instead.
- **Surface (#FFFFFF):** cards. Always black text inside, in both modes.
- **Ink (#0A0A0A):** text, outlines and the offset shadow. Muted brown-black (#4A4430) for times and secondary lines.
- **Primary (#0A0A0A):** black buttons with yellow labels. In dark mode the button turns yellow with black text.
- **Accent (#FF4F3A):** tomato, only for things that need you now: the "nearby" heads-up, the courier's avatar, the delivered stamp.

## Typography

Bricolage Grotesque at extra bold for the arrival time and headings, set tight; medium for body. Space Mono, small and uppercase, for timestamps, order numbers and street names on the map.

## Layout

On wide screens two columns: the arrival card with the five-step tracker and the courier card on the left; the street map and the live update feed on the right. On phones it becomes one column in reading order: time, map, courier, updates.

## Elevation & Depth

No blur anywhere. Depth is a hard, offset black shadow (5px down and right) under every card and 3px under buttons; pressing a button pushes it into its shadow. In dark mode the shadow turns cream so it reads on black.

## Shapes

14px corners on cards and buttons, full pills for badges and the tracker's step dots, 2px black outlines on everything that holds content.

## Motion

Quick and punchy, with a small overshoot. Arrival digits roll like an odometer as minutes pass. The tracker line fills step by step and the current step throbs. The scooter glides along its street and bobs; the stretch still to go marches. New updates drop in at the top of the feed. On delivery the stamp slams down with a shake, and rating stars fill one after another.

## Components

Arrival card: label, huge rolling minutes, address. Tracker: five round icon dots on a line that fills. Map: flat street blocks, a route, the scooter and a pulsing home pin. Feed: time and one line per update. Courier card: avatar, name, vehicle, call and message buttons with preset messages. Rating: five stars.

## Do's and Don'ts

- Do keep every card on the same outline weight and shadow offset.
- Do keep tomato for urgent or celebratory moments only.
- Don't use soft shadows, gradients or blur.
- Don't put grey text on yellow; use the muted brown-black.
