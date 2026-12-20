---
version: alpha
name: Parcel
description: A waitlist hero on warm off-white, with a tight two-line headline and kraft cardboard boxes that drop in, squash and stack.
colors:
  canvas: "#F3F2EE"
  surface: "#F8F7F4"
  surface-soft: "#E9E7E1"
  ink: "#141311"
  ink-muted: "#76726A"
  primary: "#141311"
  on-primary: "#F6F5F1"
  accent: "#C18A54"
  kraft-dark: "#996535"
  hairline: "#DEDBD3"
  error: "#B3261E"
  canvas-dark: "#121110"
  on-dark: "#ECE9E2"
  primary-dark: "#F1EEE7"
  on-primary-dark: "#141311"
  error-dark: "#FF7A6B"
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 46px
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: -0.045em
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.08em
rounded:
  sm: 6px
  md: 10px
  lg: 14px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 180ms
    timingFunction: ease-out
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  slow:
    duration: 1100ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 28px
    padding: 0 12px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 12px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
    typography: "{typography.code}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A launch waitlist that feels like a shipping dock. Warm off-white, a small wordmark with a box glyph, a tight two-line headline, one grey line of cities, and an email field. Below, three kraft cardboard boxes sit on the floor with soft shadows. For physical products, drops, events and anything that arrives in a box.

## Colors

- **Canvas (#F3F2EE):** warm paper white, close to a warehouse floor in daylight.
- **Ink (#141311):** near-black for the headline, the wordmark and the primary button.
- **Ink muted (#76726A):** warm grey for the paragraph and secondary copy.
- **Accent (#C18A54):** kraft brown, used only on the boxes; lighter on lids, darker on the sides.

## Typography

Geist, set tight: the headline at medium weight with strong negative tracking, two lines, centred. Body small and grey. Geist Mono for everything printed on a box: labels, barcodes, place numbers.

## Layout

A single centred column at the top, the boxes anchored to the bottom of the frame. The headline never goes beyond two lines; the boxes stand slightly isometric, the middle one set a little further back.

## Elevation & Depth

The page is flat; the boxes carry all the depth. They are drawn as real 3D cubes, tilted slightly so the lid and one side show, and each casts a soft blurred shadow on the floor towards the left.

## Shapes

Boxes are hard-edged. Interface elements use small radii: 6px on buttons, 10px on the email field.

## Motion

Springy, with a little bounce. Boxes drop in one after another, land, squash and spring back. Hover lifts a box and cracks its lid open on a back hinge while its shadow shrinks. Joining the waitlist drops a fourth small box onto the stack with your place number on its label, and the box beneath gives under it.

## Components

A boxed wordmark. An email field with an inline "Join the waitlist" button that turns into a confirmation with your place number. Box labels with mono text and a striped barcode.

## Do's and Don'ts

- Do print on the boxes in flat near-black and mono type, like real cartons.
- Do keep the copy specific: dates, cities, a place number.
- Don't add colour to the interface; the kraft brown is the only warm tone.
- Don't stack more than four boxes; the scene should stay uncluttered between drops.
