---
version: alpha
name: Cassette
description: A warm cream-and-orange music section built around a drawn cassette tape, with spinning reels, a 3D side flip, a soft serif and mono track times.
colors:
  canvas: "#F5ECDD"
  surface: "#FBF5EB"
  surface-soft: "#EFE3D0"
  ink: "#2A1A10"
  ink-muted: "#6E5646"
  primary: "#EE6A2C"
  on-primary: "#24130A"
  accent: "#F2A541"
  shell: "#C9C5BE"
  tape: "#4A2D1C"
  hairline: "#E2D4BF"
  error: "#B3261E"
  canvas-dark: "#1B140F"
  on-dark: "#F3E7D6"
  primary-dark: "#FF7D3F"
  on-primary-dark: "#1F0E05"
  error-dark: "#FF8A7A"
typography:
  display-lg:
    fontFamily: Young Serif
    fontSize: 44px
    fontWeight: 400
    lineHeight: 1.02
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Hanken Grotesk
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.04em
rounded:
  sm: 8px
  md: 12px
  lg: 18px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.5, 1)
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.34, 1.32, 0.5, 1)
  slow:
    duration: 800ms
    timingFunction: cubic-bezier(0.34, 1.32, 0.5, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 44px
    padding: 0 20px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: 999px
    height: 40px
    padding: 0 14px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  track-row:
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 8px
  tab:
    textColor: "{colors.ink-muted}"
    padding: 8px 12px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The "now playing" section of a small tape label. A cassette drawn in full detail (grey shell, cream label, orange band, two reels behind a smoked window) rests on the lower half of its album sleeve. Round transport keys sit under it; the album's story and tracklist sit beside it. Everything is warm: cream paper, burnt orange, brown tape. For music releases, podcasts, audio products and anything that wants to feel like an object you can hold.

## Colors

- **Canvas (#F5ECDD):** cream paper. Surface (#FBF5EB) is a lighter sheet of the same paper.
- **Ink (#2A1A10) and ink-muted (#6E5646):** warm dark brown and a softer brown for times and notes.
- **Primary (#EE6A2C):** burnt orange for the play key, the progress bar, the active side tab and the cassette's label band. Dark brown text sits on it.
- **Accent (#F2A541):** a mustard stripe on the label and the sleeve; never for text.
- **Object colours:** the cassette shell (#C9C5BE) and tape (#4A2D1C) stay the same in both modes, like a real object under different light.
- **Dark mode:** a deep brown room (#1B140F) with cream text and a brighter orange.

## Typography

Young Serif for the album title and the writing on the label: round, friendly, a little old-fashioned. Hanken Grotesk for body and track names. DM Mono for track numbers, times and the small print on the tape (catalogue number, "CHROME", "C-60").

## Layout

Two columns at desktop: the object on the left (sleeve, cassette overlapping it, then the transport), the copy on the right (eyebrow, title, artist, paragraph, side tabs, tracklist, reserve button). On narrow screens the object comes first and the section scrolls inside its frame.

## Elevation & Depth

The cassette is the only lifted thing: a soft brown drop shadow beneath it and a lighter one under the sleeve. The play key has a small orange-brown shadow. Everything else is flat paper.

## Shapes

Round keys and pill buttons. The cassette keeps real proportions: 12px shell corners, a rounded window, screws, a trapezoid ridge with capstan holes. Track rows have 8px corners on hover.

## Motion

Friendly and physical, with a little bounce. The cassette drops onto the sleeve on load. While playing, both reel hubs spin and the tape mass moves from the left reel to the right over the length of the side. Turning to the other side rotates the whole tape 180° in 3D, overshooting slightly before it settles. The playing row shows a three-bar level meter. Keys squash on press. With reduced motion the reels stand still and the flip is instant.

## Components

- **Cassette:** SVG, one face per side, backface hidden; reel size follows progress through the side.
- **Transport:** previous, play/pause (large orange), next, and a "Side B" key that turns the tape over.
- **Progress:** a thin bar you can click to seek, with mono elapsed and total time.
- **Tracklist:** side tabs with running times; click a track to play it.

## Do's and Don'ts

- Do keep the cassette faithful: reels, window, screws, ridge.
- Do let orange mark only what is playing or pressable.
- Don't use real tape brands or logos on the label; invent the label and catalogue number.
- Don't blur or glow the backdrop; the sleeve is a crisp object behind the tape.
