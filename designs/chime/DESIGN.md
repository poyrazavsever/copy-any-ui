---
version: alpha
name: Chime
description: A calm, light-grey developer-tool section built around a stack of compact white toasts, each with a dot-matrix progress glyph and a soft blue pill action.
colors:
  canvas: "#EDEDEB"
  surface: "#FFFFFF"
  surface-soft: "#E4E4E2"
  ink: "#17181B"
  ink-muted: "#5C5E66"
  primary: "#2D54D2"
  on-primary: "#FFFFFF"
  accent: "#D9A21F"
  pill: "#E8EEFC"
  success: "#2F9E5B"
  hairline: "#DADAD7"
  error: "#C63A2E"
  canvas-dark: "#141416"
  on-dark: "#ECECEE"
  primary-dark: "#A3B8FF"
  on-primary-dark: "#0F1533"
  error-dark: "#FF8A7E"
typography:
  display-lg:
    fontFamily: Onest
    fontSize: 40px
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: -0.025em
  body-md:
    fontFamily: Onest
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Onest
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Martian Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 12px
  lg: 16px
  full: 9999px
spacing:
  sm: 8px
  md: 14px
  lg: 28px
motion:
  fast:
    duration: 180ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  base:
    duration: 360ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 600ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  toast:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: 58px
    padding: 0 14px
    shadow: 0 1px 2px rgba(23,24,27,0.06), 0 8px 24px rgba(23,24,27,0.06)
  button-primary:
    backgroundColor: "{colors.pill}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    height: 28px
    padding: 0 12px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A section for a command-line build tool whose notifications are its best feature. A calm, light grey canvas with almost nothing on it, and in the middle a stack of small white toasts: the newest in front, older ones tucked behind it like cards in a pile. Quiet, precise, nothing competing for attention.

## Colors

- **Canvas (#EDEDEB):** a soft neutral grey; in dark mode a near-black (#141416).
- **Surface (#FFFFFF):** toasts, the only white on the page.
- **Ink (#17181B):** titles; muted grey for the sub line.
- **Primary (#2D54D2):** blue text on a pale blue pill (#E8EEFC) for the toast action. Never a solid blue fill.
- **Accent (#D9A21F):** amber dots in the progress glyph when something needs attention; green (#2F9E5B) when it is done.

## Typography

Onest throughout: medium weight, tight tracking for the headline; regular for body. Martian Mono, small, for version tags and counts.

## Layout

Centred and spare: a short heading block, the toast stack in a wide band of empty canvas, then three one-line notes in a row at the bottom. On narrow screens the notes stack and the toasts take the full width.

## Elevation & Depth

Toasts float on a very soft two-layer shadow. Cards behind the front toast step up 10px and shrink 5% each, so the pile reads as depth without blur.

## Shapes

16px corners on toasts, full pills for actions, 1px-rounded squares for the dot-matrix glyph.

## Motion

Calm and unhurried. New toasts slide up from below while the others ease back; hovering fans the stack out into a list and leaving folds it away; an action spins briefly, lands on a check, then the toast drifts down and fades. The glyph's leading column blinks while work is running.

## Components

Toast: dot-matrix glyph, title, sub line, pill action. Dot-matrix glyph: three rows of nine dots, lit left to right by progress. Pill action: pale blue with blue text; resolves to a check and a past-tense label.

## Do's and Don'ts

- Do keep one action per toast, written as a verb.
- Do keep the stack to four; older notices fall away.
- Don't use colour on the toast body; colour lives only in the glyph and the pill.
- Don't steal focus or block the page; toasts never become modals.
