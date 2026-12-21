---
version: alpha
name: Parley
description: A playful, friendly messenger floating over a dusk landscape. A white chat panel with very round pink and cyan bubbles, bouncy typing dots and reactions that pop.
colors:
  canvas: "#FBE6DA"
  surface: "#FFFFFF"
  surface-soft: "#F5F0F7"
  ink: "#2A2140"
  ink-muted: "#6B6282"
  primary: "#C2257A"
  on-primary: "#FFFFFF"
  bubble-mine: "#FF7AC6"
  bubble-theirs: "#7DE3FF"
  on-bubble: "#241A33"
  online: "#2DBE6C"
  hairline: "#ECE5F0"
  error: "#D23A3A"
  canvas-dark: "#141226"
  card-dark: "#232131"
  on-dark: "#F1EDF7"
  primary-dark: "#FF8ACD"
  on-primary-dark: "#2A0F22"
  error-dark: "#FF8A8A"
typography:
  display-lg:
    fontFamily: Nunito
    fontSize: 32px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.01em
  body-md:
    fontFamily: Nunito
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: Nunito
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 16px
  lg: 22px
  xl: 28px
  full: 9999px
spacing:
  sm: 8px
  md: 14px
  lg: 24px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  base:
    duration: 380ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  slow:
    duration: 620ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: 16px
    shadow: 0 2px 6px rgba(42, 33, 64, 0.08), 0 24px 60px rgba(42, 33, 64, 0.18)
  input:
    rounded: "{rounded.full}"
    height: 44px
    padding: 0 18px
  chip:
    rounded: "{rounded.full}"
    padding: 6px 12px
  bubble:
    rounded: "{rounded.lg}"
    padding: 9px 14px
    textColor: "{colors.on-bubble}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A direct-messages screen for a friendly social app. The page is an evening landscape, a peach and lilac sky over soft rolling hills, and on top of it floats one white chat panel. Inside, very round bubbles in candy pink (yours) and sky cyan (theirs) with dark text. It should feel playful and warm, like texting someone you like at sunset.

## Colors

- **Canvas (#FBE6DA):** the peach of the dusk sky; the scene behind the panel is a gradient from lilac to peach to apricot, with hills in dusty rose and plum. Dark mode turns it into a night scene (#141226) with stars.
- **Surface (#FFFFFF):** the chat panel. In dark mode graphite (#232131).
- **Bubbles:** pink (#FF7AC6) for your messages and cyan (#7DE3FF) for theirs, always with dark ink (#241A33) on top, in both modes.
- **Primary (#C2257A):** a deep magenta for the send button, unread counts and links; a lighter pink (#FF8ACD) in dark mode.
- **Online (#2DBE6C):** the small presence dot on avatars.

## Typography

Nunito throughout, rounded and soft: extra bold for names and headings, medium for messages. Geist Mono, small, for timestamps and the read receipts line.

## Layout

The scene fills the frame; the panel floats over it with a margin on every side. On wide screens the panel has two columns: conversations on the left, the open thread on the right. On phones the conversation list collapses into a strip of round avatars across the top of the panel.

## Elevation & Depth

The panel is the only raised object: a soft, wide, neutral shadow that lifts it off the landscape. Bubbles, chips and inputs are flat.

## Shapes

Everything is round. 28px panel corners, 22px bubbles with the corner nearest the sender tightened to 6px, full pills for chips, inputs and buttons, circles for avatars.

## Motion

Bouncy and friendly, on an overshooting spring. New messages pop up from the bottom; your own fly up out of the composer. The typing indicator's three dots hop in turn. Reactions pop in with a little overshoot. Switching conversations slides the thread sideways. Clouds drift across the sky and, at night, stars twinkle.

## Components

Bubble: rounded 22px, dark text, a reaction badge on its corner. Typing indicator: a cyan bubble with three dots. Conversation row: avatar with initials and presence dot, name, last line, time, unread count. Composer: a pill input with a round send button. Quick replies: pill chips above the composer.

## Do's and Don'ts

- Do keep bubble text dark on both bubble colours, in both modes.
- Do group consecutive bubbles from the same sender and tighten their inner corners.
- Don't put the scene's colours inside the panel.
- Don't use more than one reaction per message from you.
