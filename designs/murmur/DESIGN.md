---
version: alpha
name: Murmur
description: An FAQ told as a chat thread, with dark grey question bubbles and answers that type themselves out in a deep orange bubble from the other side.
colors:
  canvas: "#0A0A0B"
  surface: "#131315"
  surface-soft: "#2A2A2E"
  ink: "#F2F2F0"
  ink-muted: "#A3A3A8"
  primary: "#C9461A"
  on-primary: "#FFFFFF"
  accent: "#FF7A45"
  hairline: "#232326"
  error: "#FF6B5E"
  canvas-light: "#F2F1EE"
  on-light: "#18181A"
  primary-light: "#C9461A"
  on-primary-light: "#FFFFFF"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Bricolage Grotesque
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.03em
  body-md:
    fontFamily: Onest
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Onest
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Martian Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 18px
  lg: 28px
spacing:
  sm: 6px
  md: 12px
  lg: 28px
motion:
  fast:
    duration: 140ms
    timingFunction: ease-out
  base:
    duration: 300ms
    timingFunction: cubic-bezier(0.34, 1.45, 0.64, 1)
  slow:
    duration: 520ms
    timingFunction: cubic-bezier(0.34, 1.45, 0.64, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  input:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 14px
  badge:
    rounded: "{rounded.sm}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A help section that reads like a conversation. Questions sit in a column as small dark grey message bubbles; tap one and a reply arrives from the other side, in a deep orange bubble with a small avatar, after a beat of typing dots. Only one answer is open at a time, so the thread never gets long. For FAQs, support pages and onboarding for products with a friendly voice.

## Colors

- **Canvas (#0A0A0B):** near-black page.
- **Surface (#131315):** the rounded chat panel, a hair lighter.
- **Surface soft (#2A2A2E):** question bubbles.
- **Ink (#F2F2F0):** text; muted text is a neutral grey at 4.5:1 or better.
- **Primary (#C9461A):** the answer bubble and the send button, deep enough that white text reads.
- **Accent (#FF7A45):** a brighter orange for the avatar and the typing dots only.

## Typography

Bricolage Grotesque for the section heading: soft, a little quirky. Onest for every bubble, small and even. Martian Mono for the tiny meta line (time, read state).

## Layout

One centred panel, one narrow chat column. Questions are left-aligned and only as wide as their text. Answers are right-aligned with the avatar at their bottom-right corner. A composer at the foot lets people ask something that is not listed.

## Elevation & Depth

Flat. The panel separates from the page by a step in tone and a hairline. Bubbles have no borders or shadows.

## Shapes

Pill-like bubbles (18px) with one tighter corner where the bubble points at its sender. Panel at 28px. Avatar is a circle.

## Motion

Friendly and a little springy. Questions pop in one after another. A tapped question nudges; the reply opens its space, shows three bouncing dots, then types its text in at reading pace. The previous reply folds away as the next one opens.

## Components

Question bubble (grey, left, tighter bottom-left corner). Answer bubble (orange, right, tighter bottom-right corner) with avatar. Typing indicator. Composer field with an orange send button.

## Do's and Don'ts

- Do keep answers to two or three short sentences, like a real reply.
- Do keep only one answer open.
- Don't put more than one orange bubble on screen.
- Don't add borders or shadows to bubbles.
