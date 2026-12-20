---
version: alpha
name: Folio
description: A small publisher's catalogue on pale stone paper, with condensed italic serif titles, bracketed mono labels and painted landscapes behind the products.
colors:
  canvas: "#EFEDE6"
  surface: "#E8E5DC"
  ink: "#1C1D1A"
  ink-muted: "#686A62"
  primary: "#1C1D1A"
  on-primary: "#F4F2EC"
  accent: "#5F7046"
  hairline: "#D8D5CB"
  error: "#A3311F"
  canvas-dark: "#141512"
  on-dark: "#E9E6DC"
  primary-dark: "#E9E6DC"
  on-primary-dark: "#141512"
  error-dark: "#F2876F"
typography:
  display-lg:
    fontFamily: Instrument Serif
    fontSize: 52px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: -0.01em
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: IBM Plex Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.12em
  code:
    fontFamily: IBM Plex Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 2px
  md: 6px
  lg: 14px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 300ms
    timingFunction: ease
  base:
    duration: 600ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
  slow:
    duration: 1200ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
    shadow: none
    borderWidth: 0px
  input:
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 12px
  label-bracket:
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The new-releases shelf of an independent publisher. Pale stone paper, near-black ink, product titles set large in a condensed italic serif, and every control written as a bracketed mono label: [ CART 0 ], OPEN BOOK [+]. The product sits in front of a painted landscape inside a wide rounded panel, as if photographed on location. For shops and catalogues that sell a few things slowly and want each one to feel collected.

## Colors

- **Canvas (#EFEDE6):** pale stone paper, slightly grey.
- **Surface (#E8E5DC):** detail sheets and inputs, a step darker.
- **Ink (#1C1D1A):** near-black for titles and labels; muted ink is a warm grey.
- **Primary (#1C1D1A):** buttons are ink on paper, no brand colour.
- **Accent (#5F7046):** moss, borrowed from the landscapes, for a rare highlight.

The paintings bring their own palette of muted greens, slate greys and a little warm light; the interface around them stays black and paper.

## Typography

Instrument Serif in italic for titles: condensed, high-contrast, set big and tight. IBM Plex Mono in small upper case with wide tracking for every label, price and control. IBM Plex Sans for the occasional sentence of description.

## Layout

A thin mono top bar (press name left, cart right), a bracketed section label, a full-width marquee of titles, then one wide panel holding the scene. Below the panel, a mono bar with the current title on the left and actions on the right.

## Elevation & Depth

Flat interface, deep scene. The only depth is the product itself, drawn in 3D and floating above a soft contact shadow, and the layered hills of the painting behind it.

## Shapes

Square controls with 2px corners; the scene panel has 14px corners. Covers keep a 2px spine and 4px fore-edge.

## Motion

Calm and slow, like turning a book over in your hands. The marquee drifts at reading speed and pauses under the pointer. The book floats and turns a few degrees, picking a title spins the new one in while the landscape crossfades to another hour of the day, and opening the book swings the cover back on its hinge.

## Components

Bracketed mono labels as buttons, with a [+] that rotates into a cross when open. Marquee titles as buttons, the active one in full ink and the rest faded. A detail sheet in paper with a dl of facts and one ink button.

## Do's and Don'ts

- Do write controls as short mono labels in brackets.
- Do give every product its own scene and let the scene change with it.
- Don't add a brand colour to buttons; the product and the painting carry the colour.
- Don't speed up the marquee; titles should be readable as they pass.
