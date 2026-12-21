---
version: alpha
name: Lanyard
description: A playful conference-badge look. Off-white canvas, ink-black type in a wide display face, and cover art made of soft orange, pink and blue colour blooms on big 24px corners.
colors:
  canvas: "#F6F4EF"
  surface: "#FFFFFF"
  surface-soft: "#ECE8E0"
  ink: "#111111"
  ink-muted: "#5B5853"
  primary: "#111111"
  on-primary: "#FFFFFF"
  accent: "#FF6B2C"
  accent-pink: "#FF5FA2"
  accent-blue: "#3D6BFF"
  hairline: "#E4E0D7"
  error: "#C8261A"
  canvas-dark: "#1C1C1E"
  card-dark: "#262628"
  on-dark: "#F2F0EC"
  primary-dark: "#F2F0EC"
  on-primary-dark: "#111111"
  error-dark: "#FF8A7A"
typography:
  display-lg:
    fontFamily: Syne
    fontSize: 44px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Syne
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.1
  body-md:
    fontFamily: Albert Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Albert Sans
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.08em
rounded:
  sm: 10px
  md: 16px
  lg: 24px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 28px
motion:
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  slow:
    duration: 700ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.64, 1)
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
    shadow: 0 1px 2px rgba(17, 17, 17, 0.06), 0 18px 40px -14px rgba(17, 17, 17, 0.28)
  badge:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A conference speaker profile that feels like the badge you get at the door. On the left a printed badge hangs from a lanyard strap: drag it and it swings back on a bouncy spring, tap it and it flips to show a contact code and the speaker's schedule. On the right the profile itself: a big wide name, a short bio, links, stats that count up, a follow button and the sessions with "Add to calendar". Playful and friendly, never childish.

## Colors

- **Canvas (#F6F4EF):** a warm off-white; in dark mode a soft dark grey (#1C1C1E). The badge wall behind the lanyard is one step darker (#ECE8E0 / #232325).
- **Ink (#111111):** names, numbers and the primary button; muted ink (#5B5853) for roles and captions.
- **Cover art:** orange (#FF6B2C), pink (#FF5FA2) and blue (#3D6BFF) blooms blended into one gradient. It stays the same in both modes and is only ever art, never text colour.
- **Hairline (#E4E0D7):** rules between sessions and around outlined buttons.

## Typography

Syne, wide and bold, for the name, the stats and session titles. Albert Sans for the bio and buttons. Geist Mono, small and upper-case with open tracking, for badge numbers, times and rooms.

## Layout

Two columns on wide screens: the badge wall on the left (5 parts), the profile on the right (6 parts). On phones the wall sits on top at a fixed height and the profile follows in one column; the whole section scrolls.

## Elevation & Depth

The badge is the only raised object: a soft, neutral two-layer shadow so it reads as hanging in front of the wall. Everything else is flat on the canvas.

## Shapes

Big 24px corners on the badge and the wall, full pills for buttons and chips, a circle for the avatar.

## Motion

Springy and bouncy. The badge drops in on its strap and swings to rest; dragged, it follows the pointer and swings back with damped spring physics. Flipping turns it in 3D with a small overshoot. The cover art drifts slowly. Stats count up on entry, the follower count rolls when you follow, and buttons squash when pressed.

## Components

Lanyard badge (front: cover, avatar, name, role; back: contact code, schedule). Profile header with links. Stat row. Follow button that toggles. Session row with time, room, title and an "Add to calendar" button that resolves to a check.

## Do's and Don'ts

- Do keep the cover gradients to the three blooms; no photos.
- Do let the badge come to rest; motion should settle, not loop.
- Don't use the cover colours for text or buttons.
- Don't add more than one hanging object to a section.
