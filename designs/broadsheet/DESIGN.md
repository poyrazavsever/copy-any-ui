---
version: alpha
name: Broadsheet
description: A quiet-news front page on warm newsprint, with a high-contrast serif masthead whose O is a waxing moon, justified columns and a drop cap.
colors:
  canvas: "#E7E2D6"
  surface: "#F3EFE4"
  ink: "#161412"
  ink-muted: "#5C564C"
  primary: "#161412"
  on-primary: "#F3EFE4"
  accent: "#2D4A93"
  rule: "#BDB5A4"
  error: "#A3221A"
  canvas-dark: "#0F0E0C"
  on-dark: "#ECE6D7"
  primary-dark: "#ECE6D7"
  on-primary-dark: "#141210"
  error-dark: "#FF7B6B"
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 96px
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: -0.02em
  body-md:
    fontFamily: Source Serif 4
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.42
  label:
    fontFamily: IBM Plex Mono
    fontSize: 9px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.1em
  code:
    fontFamily: IBM Plex Mono
    fontSize: 10px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 0px
  md: 2px
  lg: 2px
spacing:
  sm: 6px
  md: 12px
  lg: 24px
motion:
  fast:
    duration: 200ms
    timingFunction: ease-out
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 20px
    shadow: none
  input:
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The front page of a newspaper that only prints quiet news. Warm newsprint, black ink, a masthead set huge in a high-contrast serif with a small moon standing in for one O, thin rules everywhere, a row of section teasers, a lead story with a drop cap in justified columns and a second story down the right. In dark mode it becomes the night edition: ink-black paper with cream type.

## Colors

- **Canvas (#E7E2D6):** the table the paper lies on, a shade darker than the sheet.
- **Surface (#F3EFE4):** newsprint.
- **Ink (#161412):** black ink; muted text (#5C564C) for bylines and datelines.
- **Primary (#161412):** ink again, for the rare button.
- **Accent (#2D4A93):** moon blue, used only for the moon in the masthead.
- **Rule (#BDB5A4):** hairlines between columns and sections.

## Typography

Playfair Display for the masthead and headlines: tall contrast, set tight. Source Serif 4 for body columns, small and justified with hyphenation, like real newsprint. IBM Plex Mono, upper-case and spaced, for datelines, section labels, page numbers and prices.

## Layout

A broadsheet grid: a strip of fine print, the masthead, a rule bar with volume, date, edition and price, a row of five teasers between rules, then the lead story across most of the width in two or three columns and a narrow second story on the right. Columns are divided by hairline rules, never by boxes.

## Elevation & Depth

The sheet sits on the canvas with one soft shadow and a faint vertical crease where it was folded. Nothing inside the paper has depth.

## Shapes

Square. Rules are 1px; the bar under the masthead is a double rule.

## Motion

Calm and printerly. The paper settles in from a fold with a slight tilt, then headlines set in one after another. The moon in the masthead slowly waxes and wanes on a long loop. Hovering a teaser draws an underline under it; clicking one swaps the lead story with a quick ink-in.

## Components

Masthead with the moon O. Dateline bar. Section teasers with a mono label and a page number. Lead story with headline, italic deck, byline and drop cap. Side story column.

## Do's and Don'ts

- Do justify body text and allow hyphens.
- Do keep labels in the mono face, upper-case.
- Don't use colour anywhere but the moon.
- Don't round corners or add cards; rules do the separating.
