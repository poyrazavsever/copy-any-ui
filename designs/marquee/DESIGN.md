---
version: alpha
name: Marquee
description: A studio showreel set in type. Pure black, cream letters, a giant italic serif headline whose last word keeps rolling, and one tomato band of project names running across the page.
colors:
  canvas: "#050505"
  surface: "#0F0F0E"
  surface-soft: "#1A1917"
  ink: "#F3EEE3"
  ink-muted: "#A39E92"
  primary: "#FF4D2E"
  on-primary: "#0A0908"
  accent: "#FF4D2E"
  hairline: "#2A2926"
  error: "#FF7A66"
  canvas-light: "#F3EEE3"
  card-light: "#ECE6D9"
  on-light: "#0A0908"
  primary-light: "#C8341A"
  on-primary-light: "#FFFFFF"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Instrument Serif
    fontSize: 96px
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: -0.02em
  body-md:
    fontFamily: Inter Tight
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Inter Tight
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.04em
  code:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  none: 0px
  sm: 2px
  md: 4px
spacing:
  sm: 8px
  md: 16px
  lg: 40px
motion:
  fast:
    duration: 180ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 520ms
    timingFunction: cubic-bezier(0.76, 0, 0.24, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 44px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    borderWidth: 1px
    borderColor: var(--foreground)
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 24px
    shadow: none
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The home page of a small design studio, built like a title sequence. A black page, cream type, a headline so large it is the picture, and a single tomato band of project names sliding past like a ticker. Work is shown as a plain numbered list; the colour only arrives when you point at a row and its preview card swings in after the cursor.

## Colors

- **Canvas (#050505):** near-pure black. In light mode it flips to cream (#F3EEE3) with black type.
- **Ink (#F3EEE3):** warm cream for everything you read; muted (#A39E92) for metadata such as discipline and year.
- **Primary (#FF4D2E):** tomato. The rolling headline word, the marquee band and the main button. Darker (#C8341A) on cream so it stays readable.
- **Hairline (#2A2926):** row dividers in the project list. No boxes, only lines.
- Preview cards carry their own colours: each project is a small abstract composition, and those colours never leak into the page.

## Typography

Instrument Serif for display, very large and set tight (0.92 line height); the rolling word is italic. Inter Tight for body, navigation and the list, with small caps-like uppercase labels at wide tracking. JetBrains Mono for row numbers, years and the studio clock.

## Layout

A header strip with the wordmark, three links and a live local clock. Below, the headline fills the left two thirds; a short pitch and the main button sit on the right. A full-width tilted band runs under it. Then the work list: index, name, discipline, year, in four aligned columns that drop to two on phones.

## Elevation & Depth

Flat. The only thing that floats is the hover preview card, which sits above the list without a shadow and reads as depth by tilting toward the direction the pointer moves.

## Shapes

Square to almost square: 0 to 4px corners. Rows are separated by 1px hairlines, the band is a plain strip, the button is a 2px-cornered block.

## Motion

Theatrical and weighted. Headline lines rise out of a clipping mask on entrance, one after the other, on a long ease-out. The headline's last word rolls vertically to the next one every couple of seconds. The marquee band glides constantly and slows to a crawl under the pointer. The preview card follows the cursor with lag and tilts with its speed. The button swaps its label upward on hover.

## Components

Rolling word: a clipped stack of words, current one in place, next one waiting below. Marquee band: tomato strip, names separated by asterisks, duplicated for a seamless loop. Work row: numbered row with hover preview, opening inline on touch. Clock: city and time in mono with a blinking colon.

## Do's and Don'ts

- Do let the type be the hero; one headline, no illustration behind it.
- Do keep tomato to three places at most per screen.
- Don't round corners past 4px or add drop shadows.
- Don't show preview colours anywhere outside their card.
