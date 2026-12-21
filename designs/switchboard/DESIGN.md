---
version: alpha
name: Switchboard
description: A white integrations section with a book-serif headline over a flat, poster-like band split into dotted cobalt and lilac fields, where two big drawn tubes pass a stream of pixel squares through a round hub.
colors:
  canvas: "#FFFFFF"
  surface: "#F6F6F3"
  surface-soft: "#EEEEE9"
  ink: "#15161A"
  ink-muted: "#5C5E66"
  primary: "#2F5BEA"
  on-primary: "#FFFFFF"
  accent: "#D7F23A"
  accent-orange: "#FF7A1A"
  accent-lilac: "#B07CFF"
  cobalt: "#2F5BEA"
  hairline: "#E3E3DE"
  error: "#C8372A"
  canvas-dark: "#111215"
  on-dark: "#F1F0EA"
  primary-dark: "#86A2FF"
  on-primary-dark: "#0B1440"
  error-dark: "#FF8577"
typography:
  display-lg:
    fontFamily: Libre Caslon Text
    fontSize: 40px
    fontWeight: 400
    lineHeight: 1.16
    letterSpacing: -0.01em
  body-md:
    fontFamily: Instrument Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.08em
  code:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 280ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 0 18px
    typography: "{typography.body-md}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 0 18px
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  badge:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 0 10px
    typography: "{typography.label}"
    borderWidth: 1px
    borderColor: var(--border)
  tag:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 3px 8px
    borderWidth: 1.5px
    borderColor: "{colors.ink}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The integrations section of a data-pipeline product. A plain white page carries a small pill label, a centred two-line headline in a classic book serif and one grey sentence. Under it a full-width band does all the talking: a cobalt field on the left, a lilac field on the right, both covered in a fine dot screen, with a big flat tube opening on each side, round white app tiles, a white hub in the middle and a stream of small square pixels running through it. Bold, flat, pop-tech; no gradients, no shadows.

## Colors

- **Canvas (#FFFFFF):** the page; near-black (#111215) in dark mode. The band keeps its colours in both modes.
- **Ink (#15161A):** headline and tag borders; grey (#5C5E66) for the sub line, with one phrase in ink and semibold.
- **Cobalt (#2F5BEA):** the source field and the primary button. Royal blue (#2346D8) and a darker hole give the tube its depth.
- **Lilac (#B07CFF):** the destination field and the pixel squares.
- **Lime (#D7F23A) and orange (#FF7A1A):** the outer rings of the two tubes and their tags (SOURCES on lime, DESTINATIONS on orange), always with a black 1.5px border.
- **Dot screen:** white dots at 22% on both fields, 7px apart.

## Typography

Libre Caslon Text at 40px, regular, for the headline: book-like, calm, never bold. Instrument Sans for the sub line and controls. Geist Mono in small caps-like uppercase with wide tracking for the pill label, the tube tags and counters.

## Layout

A centred text block (max 36rem) above a full-bleed band 300px tall. The band is split down the middle; tiles cluster at the outer edges, tubes face each other across the seam, the hub sits on the seam. Below the band, one row: the current route on the left, the record counter and two buttons on the right. Under 48rem the band turns vertical: sources on top, destinations below, the tubes rotate to face the hub, and the tiles line up in a row.

## Elevation & Depth

Flat. Depth comes only from drawn ellipses (flange, ring, body, hole) inside each tube. Tiles have a 1px ink-tinted ring, no shadow.

## Shapes

Full pills for the label and buttons, perfect circles for tiles and the hub, 4px for the tube tags, square pixels with no rounding.

## Motion

The pixel stream runs continuously from the source tube into the hub and out of the destination tube (frozen in thumbnails and with reduced motion). Tiles lift 3px on hover with the fast token. Choosing a source re-colours the stream and draws a ring round the tile; toggling a destination swaps its badge with a small pop. Run sync speeds the stream up, pulses a ring out of the hub and rolls the record counter up before a toast reports the total.

## Components

Pill label: white, 1px hairline, an icon in cobalt and mono uppercase text. App tile: 46px white circle with an invented two-colour glyph; selected sources get a black ring plus lime halo, active destinations an orange check badge. Tube tag: lime or orange with a black border and mono uppercase label. Hub: white circle with the product mark. Buttons: cobalt pill and a white outlined pill.

## Do's and Don'ts

- Do keep the band flat: solid fields, dots and ellipses, nothing glossy.
- Do keep tile glyphs simple and invented; never real logos.
- Do keep the headline regular weight and centred over two lines.
- Don't add gradients or glows to the fields; the dot screen is the only texture.
- Don't put more than five tiles on a side; the rest live behind "All connectors".
