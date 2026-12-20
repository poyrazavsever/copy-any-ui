---
version: alpha
name: Docket
description: A scheduling product in lavender-white, with pastel event blocks carrying a thick coloured bar, a red now-line and a rounded grotesque.
colors:
  canvas: "#F6F5FB"
  surface: "#FFFFFF"
  surface-soft: "#EEECF7"
  ink: "#1D1B29"
  ink-muted: "#5C5870"
  primary: "#5B4FD6"
  on-primary: "#FFFFFF"
  accent: "#D9932B"
  lavender: "#7B6EE0"
  mint: "#3E9A64"
  coral: "#D9534A"
  teal: "#2C93A0"
  hairline: "#E2E0EC"
  error: "#C2372E"
  canvas-dark: "#13121C"
  on-dark: "#E9E7F3"
  primary-dark: "#A399F5"
  on-primary-dark: "#16122E"
  error-dark: "#FF8A7E"
typography:
  display-lg:
    fontFamily: Bricolage Grotesque
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
  body-md:
    fontFamily: Onest
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Onest
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Red Hat Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 16px
spacing:
  sm: 8px
  md: 14px
  lg: 28px
motion:
  fast:
    duration: 160ms
    timingFunction: ease-out
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.3, 1.3, 0.5, 1)
  slow:
    duration: 600ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
    borderWidth: 1px
    borderColor: var(--border)
  event:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 4px 8px
  input:
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 12px
  badge:
    rounded: "{rounded.lg}"
    padding: 0 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A calendar people actually like opening. A white week grid on a faintly lavender page, hours down the side, and every event a soft pastel block with a thick coloured bar on its left, so the type of a meeting reads before its title does. A single red line marks the present. For scheduling, booking and planning products that want calm order with a little colour.

## Colors

- **Canvas (#F6F5FB):** white with a trace of lavender.
- **Surface (#FFFFFF):** the grid and popovers.
- **Ink (#1D1B29):** near-black with a violet cast; muted text is a grey-violet that stays readable on every pastel.
- **Primary (#5B4FD6):** violet, for the main button, today's date and selection rings.
- **Event colours:** lavender (#7B6EE0) for team meetings, mint (#3E9A64) for 1:1s, amber (#D9932B) for focus time, coral (#D9534A) for personal time and the now-line, teal (#2C93A0) for external calls. Each appears as a strong bar plus a pale tint of itself; in dark mode the tint becomes a 20% wash and the bar lightens.

## Typography

Bricolage Grotesque for headings: friendly, slightly quirky, set tight. Onest for event titles and body copy, at small sizes. Red Hat Mono for times, dates and the hour gutter, so columns of numbers line up.

## Layout

A short heading with week controls on one row, the calendar filling the rest. Five day columns after a 52px hour gutter, 52px per hour, dashed hour rules. On narrow screens the grid shows one day, picked from a row of date chips.

## Elevation & Depth

Flat grid on a 1px hairline. Only popovers lift, with a soft violet-tinted shadow; events gain a faint one on hover.

## Shapes

Gently rounded: 6px on events, 10px on buttons, 16px on the calendar panel. The event bar is a 3px pill.

## Motion

Friendly and a little springy. The grid tilts up into place on load, events pop in one after another, weeks slide sideways, new focus blocks grow down from where you clicked, and the now-line creeps on minute by minute.

## Components

Event blocks (bar, title, time, place), a detail popover with attendees and RSVP, week switcher, date chips, and a violet primary button.

## Do's and Don'ts

- Do keep event colours tied to meeting types, never decorative.
- Do set every time in the mono face.
- Don't stack shadows on events; the bar carries the emphasis.
