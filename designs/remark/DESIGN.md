---
version: alpha
name: Remark
description: A friendly lilac-grey discussion section with round white cards, a violet accent, threaded replies on soft connector lines and a pink heart that bursts when you like something.
colors:
  canvas: "#F1F0F7"
  surface: "#FFFFFF"
  surface-soft: "#E8E6F2"
  ink: "#16161D"
  ink-muted: "#5E5C6E"
  primary: "#6C4CF5"
  on-primary: "#FFFFFF"
  accent: "#E8407A"
  hairline: "#DFDDEA"
  error: "#C8323C"
  canvas-dark: "#12112A"
  card-dark: "#1B1A38"
  hairline-dark: "#2C2A52"
  on-dark-muted: "#A9A6C8"
  on-dark: "#ECEBF7"
  primary-dark: "#A995FF"
  on-primary-dark: "#16123A"
  accent-dark: "#FF7AA8"
  error-dark: "#FF8A8F"
typography:
  display-lg:
    fontFamily: Rubik
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: -0.02em
  body-md:
    fontFamily: Rubik
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Rubik
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 14px
  lg: 18px
  full: 9999px
spacing:
  sm: 8px
  md: 14px
  lg: 24px
motion:
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  base:
    duration: 260ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  slow:
    duration: 480ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 34px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 34px
    padding: 0 14px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 18px
    shadow: 0 1px 2px rgba(22,22,29,0.04), 0 6px 20px rgba(22,22,29,0.05)
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 28px
    padding: 0 10px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The discussion under a post in a small design community. A friendly, playful layout: one white post card with an abstract picture, then a threaded conversation where replies hang off soft connector lines. It should feel like people talking, not like a forum database: round avatars with initials, relative times, a heart that bursts when you like something.

## Colors

- **Canvas (#F1F0F7):** a light lilac grey; in dark mode a deep indigo (#12112A).
- **Surface (#FFFFFF):** the post and comment cards; indigo (#1B1A38) in dark mode.
- **Ink (#16161D):** names and text; muted grey-violet (#5E5C6E) for times and meta.
- **Primary (#6C4CF5):** violet for the reply button, the active sort tab, mentions and the "new" highlight.
- **Accent (#E8407A):** pink, only for a liked heart and its burst.

## Typography

Rubik throughout: semibold for the post title and names, regular for comments. Geist Mono, small, for counts, times and the comment total.

## Layout

A single column up to about 640px wide: post card first, then a header row with the comment count and a Top / Newest switch, then the thread. Replies indent 40px under their parent and connect to it with a rounded elbow line. On phones the indent shrinks to 28px and the reaction bar wraps.

## Elevation & Depth

Cards sit on a barely-there two-layer shadow. Nothing else floats except the emoji bar, which lifts over the card it belongs to.

## Shapes

18px corners on cards, full pills for buttons, chips and reactions, circles for avatars. Connector lines are 1.5px with a 12px elbow radius.

## Motion

Bouncy and quick. The thread enters comment by comment. Liking a heart pops it with an overshoot and throws six small particles; the count rolls to the next number. The reply composer grows open from the comment, a posted comment slides in with a violet wash that fades. Hidden replies expand with a height animation. Switching Top and Newest moves each comment to its new place (FLIP). A typing indicator with bouncing dots says someone is replying.

## Components

Post card: author row, title, short text, abstract picture, reaction totals. Comment: avatar, name, time, text, then Like, Reply and a reaction trigger. Emoji bar: a pill of five emoji that pops out on hover or focus. Composer: an auto-growing text field with Cancel and Post.

## Do's and Don'ts

- Do keep pink for hearts only.
- Do indent replies with lines, never with nested cards.
- Don't show more than two levels of nesting; deeper replies collapse behind "show more".
- Don't use exact timestamps in the thread; relative times read as conversation.
