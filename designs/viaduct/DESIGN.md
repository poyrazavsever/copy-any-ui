---
version: alpha
name: Viaduct
description: A Victorian engraving on warm paper, with sepia ink, an old-style serif with ink-trap character and fine line hatching instead of fills.
colors:
  canvas: "#F7F3EA"
  surface: "#F2ECE0"
  ink: "#33210F"
  ink-muted: "#76604C"
  primary: "#5B3A22"
  on-primary: "#FBF7EE"
  accent: "#A4552B"
  hairline: "#E2D8C6"
  error: "#A3301C"
  canvas-dark: "#17110B"
  on-dark: "#EADCC6"
  primary-dark: "#D9B48A"
  on-primary-dark: "#1A120A"
  error-dark: "#F08A6E"
typography:
  display-lg:
    fontFamily: IM Fell English
    fontSize: 40px
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: IBM Plex Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 3px
  md: 6px
  lg: 10px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 200ms
    timingFunction: ease-out
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  slow:
    duration: 700ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 36px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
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
    rounded: "{rounded.sm}"
    height: 36px
    padding: 0 12px
  link:
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-md}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A footer that reads like the last page of a nineteenth-century railway guide. Warm off-white paper, sepia-brown ink, an old-style serif for the wordmark and headings, and one large engraved illustration along the bottom: a stone viaduct with a steam train crossing it. Everything drawn is line work, hatching and brick coursing, never a flat fill or gradient. For products that want a sense of craft, patience and dependability.

## Colors

- **Canvas (#F7F3EA):** warm paper, never pure white.
- **Surface (#F2ECE0):** inputs and quiet panels, barely off the paper.
- **Ink (#33210F):** dark sepia for text; muted ink is a faded brown.
- **Primary (#5B3A22):** walnut brown, for the one button and for every line of the engraving.
- **Accent (#A4552B):** rust, for a rare highlight such as a link hovered in a long list.

In dark mode the paper turns to a dark tobacco brown and the ink to pale parchment, so the engraving reads as a negative plate.

## Typography

IM Fell English for the wordmark and column headings: an old-style serif with uneven, inky character. Inter for links and body copy so long lists stay readable at small sizes. IBM Plex Mono for the copyright, timetables and status lines.

## Layout

Two halves. The top holds the wordmark, a two-line tagline, a newsletter field and the copyright on the left, and three link columns on the right. The bottom third is the illustration, running edge to edge and cropping from the centre on narrow screens.

## Elevation & Depth

Flat. Depth comes from engraving: diagonal hatching inside the arches and under the cornice, brick courses across the wall, a parapet of thin railings in front of the train. No shadows.

## Shapes

Small radii: 3px on the button and input, 10px on the rare panel. The illustration supplies all the curves.

## Motion

Calm and steady, like a train at cruising speed. The train crosses the viaduct on a slow loop with its wheels turning and a gentle rock; puffs of steam leave the chimney, drift back and fade. Hovering a link column lets off a single whistle of steam. Link underlines draw in from the left.

## Components

A walnut button with small type. Links in muted ink with an underline that draws in on hover. Column headings in the serif. Engraved illustrations drawn in one ink colour with hatched patterns, brick coursing and railing patterns.

## Do's and Don'ts

- Do draw with lines and hatching in a single ink colour.
- Do keep one illustration per screen and let it run to the edges.
- Don't use flat colour fills, gradients or drop shadows in the artwork.
- Don't let the train whistle more than once every second or so; it is a detail, not a show.
