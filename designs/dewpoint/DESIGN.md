---
version: alpha
name: Dewpoint
description: A warm habit-coaching landing page on oat paper, with chunky grotesque headings, lilac and chocolate stripes and colour-blocked stat tiles with geometric patterns.
colors:
  canvas: "#F8F3EC"
  surface: "#FFFDF9"
  surface-soft: "#EFE7DC"
  ink: "#24160F"
  ink-muted: "#6B5A4E"
  primary: "#2B1A13"
  on-primary: "#FBF5EE"
  accent: "#D9A8F0"
  ochre: "#C58A45"
  tangerine: "#E8893A"
  butter: "#F2D77A"
  slate: "#BFCDE0"
  hairline: "#E4D9CB"
  error: "#B3361E"
  canvas-dark: "#17100C"
  on-dark: "#F3E9DF"
  primary-dark: "#F3E9DF"
  on-primary-dark: "#24160F"
  error-dark: "#FF8A6E"
typography:
  display-lg:
    fontFamily: Bricolage Grotesque
    fontSize: 44px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.02em
  body-md:
    fontFamily: Instrument Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Instrument Sans
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 12px
  lg: 18px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    borderWidth: 1.5px
    borderColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 18px
    shadow: 0 1px 0 rgba(36,22,15,0.08)
  stat-tile:
    rounded: 0px
    padding: 18px
    textColor: "{colors.ink}"
  chip:
    rounded: "{rounded.full}"
    padding: 4px 10px
    typography: "{typography.label}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A landing page for a nutrition coach that feels like a cookbook more than a clinic. Oat-coloured paper, chocolate-brown type, and a handful of saturated, edible colours (lilac, tangerine, butter, slate blue) used as solid blocks. The hero pairs a blunt, chunky headline with a product card framed in a striped panel; below it, a strip of colour-blocked stat tiles carries a geometric pattern each.

## Colors

- **Canvas (#F8F3EC):** oat paper. In dark mode, a roasted brown (#17100C).
- **Ink (#24160F):** dark chocolate for headings and body; muted text is a cocoa grey.
- **Primary (#2B1A13):** the solid dark pill for the main call to action.
- **Accent (#D9A8F0):** lilac, the signature: stripes, a stat tile, highlights.
- **Tangerine, butter, slate, ochre:** food colours for tiles, habit cells and the picture frame. Always as solid fills with chocolate text on top, never as text colours.

## Typography

Bricolage Grotesque, bold and tight, for headlines and big numbers: friendly, a bit squat, very legible. Instrument Sans for body and labels. DM Mono only for small figures inside the product card.

## Layout

Hero in two columns: headline, copy and one call to action on the left; the framed product card on the right. Under it, four stat tiles butt against each other in a single strip with no gaps, then the next section's heading. On narrow screens the hero stacks and the tiles fall into a two-by-two grid.

## Elevation & Depth

Flat. Depth comes from the thick ochre frame and the stripes behind the product card, not from shadows. Cards get a single hairline.

## Shapes

Pills for buttons and chips; soft 12px corners on cards; the stat tiles and the picture frame stay square so the patterns read as print.

## Motion

Friendly and a little springy. The stripes behind the product card slide slowly and endlessly; the week grid fills in cell by cell; stat numbers count up once; chips pop when toggled with a small bounce.

## Components

Dark pill button with an arrow. Outlined pill for the nav's secondary action. Habit chips with a colour dot that fill when done. Stat tiles: a big bold number, a one-line caption, a pattern bleeding off the right edge.

## Do's and Don'ts

- Do keep text on coloured tiles chocolate-brown, never white.
- Do use one pattern per tile and keep it on the tile's far side, away from the copy.
- Don't use gradients; every colour is a flat fill.
- Don't put more than one striped panel on a screen.
