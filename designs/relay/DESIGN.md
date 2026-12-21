---
version: alpha
name: Relay
description: A dense near-black developer playground with hairline panels and square-ish corners, one magenta-to-violet glow behind the input area, a teal action button, green checkboxes and monospace JSON. Technical and quiet, with exactly two loud colours.
colors:
  canvas: "#101014"
  surface: "#18181D"
  surface-soft: "#212128"
  ink: "#F2F2F5"
  ink-muted: "#A0A0AB"
  primary: "#13E0C5"
  on-primary: "#062420"
  accent: "#F0378A"
  glow-from: "#7A1E6B"
  glow-to: "#2A0F4A"
  success: "#38D47A"
  hairline: "#2B2B33"
  error: "#FF6B6B"
  canvas-light: "#FFFFFF"
  on-light: "#16161B"
  primary-light: "#0A7A6C"
  on-primary-light: "#FFFFFF"
  error-light: "#C42B2B"
typography:
  display-lg:
    fontFamily: IBM Plex Sans
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.01em
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  tab:
    fontFamily: IBM Plex Sans
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.06em
  code:
    fontFamily: IBM Plex Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: 4px
  md: 6px
  lg: 8px
  full: 9999px
spacing:
  sm: 8px
  md: 12px
  lg: 20px
motion:
  fast:
    duration: 120ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  base:
    duration: 220ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  slow:
    duration: 400ms
    timingFunction: cubic-bezier(0.3, 0, 0, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 12px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 16px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
    shadow: none
  badge:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 20px
    padding: 0 6px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 32px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
    typography: "{typography.code}"
---

## Overview

The playground page of an invented document-parsing API, Inkwell Parse. A near-black console: a top bar with the product name and three small request settings, a wide input panel washed in a deep magenta-to-violet glow and split by "OR" (upload your own file, or pick a sample), then two working columns: options on the left, the response on the right. It feels like a tool engineers leave open all day: dense, hairline-separated, monospace where the machine talks. For API consoles, developer playgrounds and request builders.

## Colors

- **Canvas (#101014) and surface (#18181D):** the page and its panels, separated by 1px hairlines (#2B2B33). In light mode white with grey hairlines; the glow panel keeps its dark gradient in both modes.
- **Glow (#7A1E6B to #2A0F4A):** a soft radial wash behind the input panel only. The one decorative surface on the page.
- **Teal primary (#13E0C5):** the upload and send buttons, with dark teal text on them (#062420). Darkens to #0A7A6C in light mode.
- **Magenta accent (#F0378A):** the selected sample's left bar, the active tab underline and the product name. Never a fill.
- **Green (#38D47A):** checked options and the progress dot in the response meta.
- **Ink:** near-white keys and labels; grey (#A0A0AB) for help text and JSON strings.

## Typography

IBM Plex Sans for the interface: 600 labels, 700 small caps tabs with 0.06em tracking, 13px help text. IBM Plex Mono for every parameter, header, file name and the JSON, at 12px with roomy 1.6 leading.

## Layout

Top bar, the glow panel (two columns with a vertical "OR" between, stacked on phones), then a two-column work area: options with a Send button on the left, the response with tabs, meta and a copy button on the right. The response scrolls inside its own panel. Under about 760px everything stacks and the page scrolls.

## Elevation & Depth

None. Panels sit flat on the canvas; depth comes from a slightly lighter fill and a hairline. No shadows, no blur.

## Shapes

4px corners on buttons, inputs and rows; 6px on panels. A 3px magenta bar marks the selected sample; 2px underlines mark tabs. Checkboxes are 14px squares with 3px corners.

## Motion

Fast and mechanical, on cubic-bezier(0.2, 0, 0, 1). The magenta selection bar slides between sample rows; tab underlines glide; checkboxes pop; Send runs a thin progress line across the meta strip, then the JSON prints line by line with a blinking caret; collapsed nodes fold away; the glow drifts very slowly.

## Components

Sample row: bold caps type, grey description, info button, magenta bar when selected. Option row: green checkbox, bold label, mono parameter, grey help. Response: tabs (JSON, Text, Headers), meta strip, copy button, JSON with fold toggles. Top bar selects: grey label, white value.

## Do's and Don'ts

- Do keep magenta for selection and teal for actions; nothing else gets colour.
- Do show the exact parameter next to every option.
- Don't round anything past 8px; this is a console, not a card deck.
- Don't put the glow anywhere but the input panel.
