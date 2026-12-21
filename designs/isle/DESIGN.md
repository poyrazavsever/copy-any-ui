---
version: alpha
name: Isle
description: Soft silver page with the top of a big black phone as the stage, where a pill-shaped island stretches and squashes between live activities with springy, bouncy motion.
colors:
  canvas: "#F2F2F4"
  surface: "#FFFFFF"
  surface-soft: "#E6E6EA"
  ink: "#111113"
  ink-muted: "#5C5C64"
  primary: "#111113"
  on-primary: "#FFFFFF"
  accent: "#2C6BED"
  island: "#000000"
  timer: "#FFB340"
  ride: "#7CE38B"
  call-accept: "#2FD36B"
  call-decline: "#FF4D4D"
  hairline: "#DCDCE1"
  error: "#C8261B"
  canvas-dark: "#16171A"
  on-dark: "#EDEDF0"
  card-dark: "#202125"
  muted-foreground-dark: "#A0A0A8"
  hairline-dark: "#2E2F34"
  primary-dark: "#F2F2F4"
  on-primary-dark: "#111113"
  error-dark: "#FF7A70"
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: -0.04em
  body-md:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 10px
  md: 16px
  lg: 28px
  phone: 56px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 36px
motion:
  fast:
    duration: 180ms
    timingFunction: cubic-bezier(0.3, 1.3, 0.6, 1)
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.5, 1)
  slow:
    duration: 620ms
    timingFunction: cubic-bezier(0.34, 1.32, 0.5, 1)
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
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  island:
    backgroundColor: "{colors.island}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 34px
  chip:
    rounded: "{rounded.full}"
    height: 36px
    padding: 0 14px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A section for a phone toolkit that turns the camera cut-out into a live surface. The page is soft silver; the right side is the top of a very large black phone with a thick bezel and a lock screen, and in its centre the island: a black pill that stretches into a timer, a ride on its way, a song, an incoming call or a file transfer. Playful and springy: every change overshoots a little and settles.

## Colors

- **Canvas (#F2F2F4):** soft silver; in dark mode a deep graphite (#16171A).
- **Island (#000000):** pure black in both modes, so it merges with the bezel the way real hardware does.
- **Primary (#111113):** ink black for the main button and the active chip; it flips to near-white in dark mode.
- **Activity colours:** amber timer (#FFB340), green ride (#7CE38B), green accept (#2FD36B), red decline (#FF4D4D), blue transfer (#2C6BED). They only appear inside the island.

## Typography

Geist throughout: semibold and tightly tracked for the headline, regular for text. Geist Mono for live numbers in the island: countdowns, call duration, percentages and ETAs, always tabular.

## Layout

Headline and three feature notes on the left; on the right the phone, cropped by the bottom of the section and fading out, with a segmented row of activity chips below it. On a phone the stage comes right after the headline and the chips wrap into a three-by-two grid.

## Elevation & Depth

The phone is a solid black slab with a thin lighter rim; the lock screen is a soft gradient wallpaper. No shadows. The island sits on top of everything as pure black.

## Shapes

56px outer phone corners and 44px screen corners. The island is a pill when compact and a 40px rounded slab when expanded. Chips and buttons are full pills; island actions are perfect circles.

## Motion

Springy and bouncy. Width, height and corner radius move together on an overshooting curve, and the content fades in only after the shape has nearly landed. Waveform bars dance while music plays, the timer ring counts down, the car inches along its track, the transfer fills. Left alone, the island cycles through activities by itself.

## Components

Island in three states: idle pill, compact (a glyph each side of the camera) and expanded (a full activity card with actions). Activity chips in a segmented row. Round accept and decline buttons. Feature notes with a small icon, title and one line.

## Do's and Don'ts

- Do keep the middle of a compact island empty; the camera lives there.
- Do let the shape land before the content appears.
- Don't use the activity colours outside the island.
- Don't stack two activities at once; a new one replaces the old.
