---
version: alpha
name: Swatch
description: A bright, sporty product-customizer hero on cool off-white, with a huge heavy black headline, small mono caps labels, a candy sky-and-coral sneaker on a soft floor shadow and one solid green buy button.
colors:
  canvas: "#EEF0F2"
  surface: "#FFFFFF"
  surface-soft: "#E3E6EA"
  ink: "#0E0F11"
  ink-muted: "#555A62"
  primary: "#0F7D3C"
  on-primary: "#FFFFFF"
  accent: "#1DB45A"
  candy-sky: "#8FD3F0"
  candy-coral: "#F4707F"
  hairline: "#D9DDE2"
  error: "#C7322B"
  canvas-dark: "#141619"
  on-dark: "#F1F3F5"
  primary-dark: "#1DB45A"
  on-primary-dark: "#04170B"
  error-dark: "#FF7D72"
typography:
  display-lg:
    fontFamily: Archivo
    fontSize: 84px
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: -0.045em
  body-md:
    fontFamily: Archivo
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Archivo
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.12em
rounded:
  sm: 3px
  md: 6px
  lg: 12px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 150ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1)
  base:
    duration: 340ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 42px
    padding: 0 18px
    typography: "{typography.code}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
    shadow: none
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 30px
    padding: 0 10px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  caption:
    textColor: "{colors.ink-muted}"
    typography: "{typography.code}"
---

## Overview

The hero of an invented sneaker brand's colour lab, Ply. Cool off-white fading to a white floor, a tiny wordmark, a huge two-line headline in heavy black grotesk, mono caps micro-labels, and on the right one high-top drawn in candy colours (sky body, coral panels, white stripes and sole) standing on a soft shadow. Everything else stays out of its way: one green buy button, a counter in the corner. Clean, sporty, a little cheeky. For product configurators, drops and launch pages for a single object.

## Colors

- **Canvas (#EEF0F2):** cool off-white at the top, fading to white where the shoe stands. In dark mode a graphite (#141619) floor.
- **Ink (#0E0F11):** the headline and labels; grey (#555A62) for the sub line and mono captions.
- **Primary green (#0F7D3C):** the buy button and the eyebrow, with white text. In dark mode the brighter #1DB45A with near-black text.
- **Candy (#8FD3F0 sky, #F4707F coral):** only on the shoe and the swatches, never on interface chrome.
- **Hairline (#D9DDE2):** chip outlines.

## Typography

Archivo at 900 for the headline: 84px on desktop, 52px on phones, -0.045em tracking and 0.9 leading so the two lines lock together. Archivo 400 for the sub line, 600 for chips. DM Mono 11px caps with 0.12em tracking for every label, price and counter.

## Layout

Top bar with the wordmark left and a mono caption right. Desktop: headline, sub, size and buy on the left; the shoe stage on the right with the part and colour pickers docked under it; the progress counter bottom-left. Phones stack headline, shoe, pickers, size and buy in one scroll.

## Elevation & Depth

The only depth is the shoe's soft elliptical floor shadow, which shrinks as the shoe floats up. Buttons and chips are flat.

## Shapes

3px corners on the buy button and chips, round 26px swatches with a 2px ring when picked, rounded organic shoe parts with a thin darker edge.

## Motion

Bouncy on cubic-bezier(0.34, 1.56, 0.64, 1). The headline lines rise in; the shoe floats; picking a colour makes the shoe hop and the part flash; dragging tilts it, and letting go past the threshold turns it to the other view; the progress counter and price roll their digits.

## Components

Part chip: mono caps, outlined, black fill when active. Swatch: round colour dot with a ring when selected. Size chip: square-ish mono number. Buy button: green, mono caps "BUY · $165". Counter: mono "CUSTOM 40 / 100".

## Do's and Don'ts

- Do keep colour on the product; the page stays black, white and one green.
- Do use mono caps for every number and label.
- Don't soften the headline weight or loosen its leading.
- Don't add a second solid button.
