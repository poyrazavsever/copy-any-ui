---
version: alpha
name: Exhale
description: A calm, flat breathing-exercise look where the whole screen is one colour that changes with the breath, muted sage to breathe in, warm orange to breathe out and off-white when paused, with flat concentric rings, a soft rounded sans and one big round button.
colors:
  canvas: "#F4F1EC"
  surface: "#FBF9F5"
  surface-soft: "#EAE5DC"
  ink: "#4B3425"
  ink-muted: "#6F5847"
  primary: "#5B7330"
  on-primary: "#FFFFFF"
  sage: "#9BB068"
  orange: "#F27C2B"
  accent: "#F27C2B"
  on-phase: "#FFFFFF"
  hairline: "#E2DCD2"
  error: "#B83A1E"
  canvas-dark: "#241A14"
  on-dark: "#F4F1EC"
  primary-dark: "#B5C98A"
  on-primary-dark: "#1E2A0C"
  error-dark: "#FF8A6A"
typography:
  display-lg:
    fontFamily: Urbanist
    fontSize: 36px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.01em
  headline:
    fontFamily: Urbanist
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.25
  body-md:
    fontFamily: Urbanist
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: Urbanist
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  timer:
    fontFamily: Urbanist
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1
  code:
    fontFamily: DM Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
rounded:
  sm: 12px
  md: 20px
  lg: 40px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 200ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  base:
    duration: 420ms
    timingFunction: cubic-bezier(0.33, 1, 0.68, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.45, 0, 0.55, 1)
  breath:
    duration: 4000ms
    timingFunction: cubic-bezier(0.45, 0, 0.55, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 0 22px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 44px
  button-play:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    size: 72px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 20px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 14px
  caption:
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
---

## Overview

A guided breathing screen where colour does the guiding. There is no chrome to speak of: the whole section is one flat colour field that turns muted sage while you breathe in, warm orange while you breathe out, and off-white with brown type when you pause. In the middle, flat concentric rings in darker tints of the same colour grow and shrink with the breath. One phase word, a small timer, one big round button. Minimal, calm, flat.

## Colors

- **Sage (#9BB068):** breathe in. White type and a white button with a sage icon.
- **Orange (#F27C2B):** breathe out. White type and a white button with an orange icon.
- **Off-white (#F4F1EC) and brown (#4B3425):** paused, ready and finished; the button turns sage with a white icon.
- **Rings:** the same colour, each ring a few percent darker toward the centre, never blurred.
- **Primary (#5B7330):** a deeper olive for solid buttons on off-white, where white type needs the contrast.
- **Dark mode:** the fields deepen (sage #4F5E2A, orange #A34E14, a warm brown-black #241A14 for paused) and type stays light.

## Typography

Urbanist, a soft rounded humanist sans: 500 at 36px for the phase word with a little negative tracking, 600 at 15px for the timer with tabular figures, 500 to 600 at 12 to 14px for notes and chips. DM Mono only for the small pattern timings.

## Layout

A phone-like column in the centre, outlined in a faint line with 40px corners: the sound pill at the top, the rings and phase word in the middle, the timer and the big round button at the bottom. On wide frames, side notes in the same colour field: the pattern on the left (chips, a one-line explanation, a bar of phase segments), the session on the right (breaths, time, pace, a week of small bars). On phones only the column remains, with the pattern chips under the sound pill.

## Elevation & Depth

None. Everything is flat colour; separation comes from tints and hairlines. The sound menu is the one raised surface, with a short soft shadow.

## Shapes

40px corners on the column, full circles for rings and the play button, full pills for chips and the sound picker, 20px corners on the summary block.

## Motion

The breath sets the pace: rings scale over the full length of each phase (4 to 8 seconds) on a symmetric in-out curve, each ring a beat behind the one inside it. The colour field crossfades in 900ms at every phase change. Labels swap with a short rise. Pausing eases the rings to where they are and fades to off-white. The sound menu drops in from the pill.

## Components

Sound pill: hairline outline, music note, name, chevron; opens a three-item menu. Pattern chip: outline pill, filled white when chosen. Play button: 72px circle. Phase segments: a row of rounded bars sized by seconds, the current one filling. Summary: the finished session in three numbers and a "Breathe again" pill.

## Do's and Don'ts

- Do let the whole field change colour; the colour is the instruction.
- Do keep rings flat tints of the field colour.
- Don't add glows, blurs or gradients to the rings.
- Don't put more than one action on screen while breathing.
