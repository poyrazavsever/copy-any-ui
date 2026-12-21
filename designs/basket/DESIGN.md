---
version: alpha
name: Basket
description: A fresh grocery-app look on a pale mint-to-cream wash, with deep leaf-green pill buttons, round green plus buttons, off-white produce tiles and a bold rounded geometric sans where one green phrase carries the headline.
colors:
  canvas: "#F3F6EF"
  surface: "#FFFFFF"
  surface-soft: "#F1F2EA"
  ink: "#16201B"
  ink-muted: "#56615A"
  primary: "#1F6F55"
  on-primary: "#FFFFFF"
  accent: "#DDEFE3"
  on-accent: "#1A5C46"
  mint: "#E3F1EA"
  cream: "#FBF3E6"
  tile: "#F6F5EF"
  deal: "#E2572E"
  star: "#E9A52B"
  hairline: "#E2E5DC"
  error: "#C2412B"
  canvas-dark: "#111814"
  on-dark: "#E9EFEA"
  primary-dark: "#62C99C"
  on-primary-dark: "#0B2018"
  error-dark: "#FF8A72"
typography:
  display-lg:
    fontFamily: Outfit
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.02em
  headline:
    fontFamily: Outfit
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.25
  body-md:
    fontFamily: Outfit
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Outfit
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  price:
    fontFamily: Outfit
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.2
  code:
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
rounded:
  sm: 10px
  md: 14px
  lg: 20px
  full: 9999px
spacing:
  xs: 6px
  sm: 10px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.64, 1)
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
    height: 40px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  button-add:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 28px
  card:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 12px
    shadow: none
  chip:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.full}"
    height: 22px
    padding: 0 8px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 42px
    padding: 0 14px
  caption:
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
---

## Overview

A grocery-delivery shop front. The page is a very soft wash from pale mint at the top left to warm cream at the bottom right, and everything on it is either an off-white tile with a drawn piece of produce, a pale green promo card, or a deep leaf-green pill. Friendly and clean: no shadows to speak of, bold rounded type, one green phrase in the headline, and round green plus buttons that throw the item into the cart.

## Colors

- **Canvas wash (#E3F1EA to #FBF3E6):** pale mint into cream, drawn as one diagonal gradient; in dark mode a deep green-black (#111814) into a warm brown-black.
- **Tile (#F6F5EF):** off-white produce tiles and category squares. White (#FFFFFF) for the search field, the cart panel and the tab bar.
- **Ink (#16201B):** near-black green for names and prices; muted (#56615A) for weights and captions.
- **Primary (#1F6F55):** deep leaf green for pills, plus buttons, the countdown boxes and the headline's green phrase. Mint green (#62C99C) in dark mode.
- **Accent (#DDEFE3 with #1A5C46 text):** pale green promo card and "15% off" chips.
- **Deal (#E2572E) and star (#E9A52B):** only for the struck-through deal tag and the rating star.

## Typography

Outfit throughout, a rounded geometric sans: 700 with -0.02em tracking for the headline (30px), 600 for section titles (17px), 700 for prices (15px), 400 for body (14px) and 500 for small grey weights and captions (12px). DM Mono only for the order number.

## Layout

A full-width header (delivery address, search, bell), then two columns on wide frames: the shop on the left (promo card, a row of square category tiles, the flash-deals row with its boxed countdown, a 4-column product grid) and a white cart panel of fixed width on the right. Below about 900px the cart becomes a bottom sheet opened from a raised round cart button in a bottom tab bar, and the product grid drops to 3 then 2 columns.

## Elevation & Depth

Flat. Tiles sit on the wash with no shadow; the only lift is the raised cart button, which has a 4px ring in the canvas colour so it reads as cut out of the tab bar. The bottom sheet slides over a 30% dark scrim.

## Shapes

14px corners on produce and category tiles, 20px on the promo card and cart panel, full pills on every button, round 28px plus buttons, 8px boxes for the countdown digits.

## Motion

Quick and bouncy. Tiles lift 3px on hover and their produce tilts. Pressing plus throws a copy of the produce in an arc to the cart (560ms), and the cart badge pops. Steppers roll their numbers, removed lines fold shut, the free-delivery bar grows, and the countdown digits drop in every second. Checkout spins, then the panel swaps to a drawn check and an order summary.

## Components

Product tile: drawn produce, name, grey weight, bold price, round green plus at the bottom right; a deal tile adds an old price and an orange "-15%" tag. Category tile: square off-white tile with a coloured icon and a label; the chosen one gets a green outline. Countdown: three green boxes with white digits split by colons. Cart line: tile thumbnail, name, weight, outlined stepper, price, remove. Free-delivery bar: thin green bar on a pale green track.

## Do's and Don'ts

- Do keep the green to buttons, the countdown and one phrase of the headline.
- Do draw produce flat with one highlight and one shadow tone, never photos.
- Don't add drop shadows to tiles or cards; the wash and the off-white do the separating.
- Don't use a second bright colour for actions; orange is only for deals.
