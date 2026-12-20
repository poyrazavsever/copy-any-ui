---
version: alpha
name: Potluck
description: A cream page in a thick sunflower frame, a warm serif headline with little round mascots between the words, and chunky pills that press down like keys.
colors:
  canvas: "#FDFCEF"
  surface: "#F7F5E2"
  ink: "#1B1A12"
  ink-muted: "#5C5843"
  primary: "#FFE15A"
  on-primary: "#1B1A12"
  accent: "#EE7547"
  blue: "#3B6CF6"
  hairline: "#E4E0C4"
  error: "#B92E1C"
  canvas-dark: "#1A1912"
  on-dark: "#F4F1DE"
  primary-dark: "#FFE15A"
  on-primary-dark: "#1B1A12"
  error-dark: "#FF7B66"
typography:
  display-lg:
    fontFamily: Young Serif
    fontSize: 68px
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: -0.02em
  body-md:
    fontFamily: Rethink Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Rethink Sans
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: DM Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 10px
  md: 16px
  lg: 24px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 120ms
    timingFunction: ease-out
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.3, 1.5, 0.5, 1)
  slow:
    duration: 700ms
    timingFunction: cubic-bezier(0.2, 0.9, 0.3, 1.25)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 44px
    padding: 0 20px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: 999px
    height: 44px
    padding: 0 20px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: none
    borderWidth: 1.5px
    borderColor: var(--border)
  input:
    rounded: 999px
    height: 44px
    padding: 0 18px
  badge:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
    rounded: 999px
    padding: 4px 12px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A playful, warm landing page for a tool where a whole team builds small apps together. The page is cream paper set inside a thick sunflower-yellow frame with one big rounded corner, and the headline is a soft serif with small round mascots sitting between the words like guests at a table. Everything clickable is a chunky outlined pill that presses down like a key.

## Colors

- **Canvas (#FDFCEF):** cream paper, never pure white.
- **Primary (#FFE15A):** sunflower yellow, used for the frame and the main pill. Text on it is always ink.
- **Accent (#EE7547):** tangerine, for the section tab and one mascot.
- **Blue (#3B6CF6):** only for a mascot; never for text or buttons.
- **Ink (#1B1A12):** a warm near-black for type, outlines and the pills' drop edge. Muted text is olive grey at 6:1 or better.
- **Dark mode:** the paper goes to a warm charcoal (#1A1912) and the frame stays yellow.

## Typography

Young Serif for headlines, large and tight, with mascots inline at about 0.86em. Rethink Sans for body copy and buttons. DM Mono for small facts such as counts and pagination.

## Layout

One centred column inside the framed page: a slim nav, the headline, a two-line subline, two pills, a small mono fact. The yellow band below the page holds a tangerine tab naming the next section. On narrow screens the frame thins and the headline steps down in size; nothing else changes.

## Elevation & Depth

No shadows. Depth comes from the frame and from a 3px solid ink edge under each pill, which the pill sinks into when pressed.

## Shapes

Pills are fully round, outlined in 1.5px ink. The page has a small radius on three corners and a large one (up to 96px) on the bottom-left. Mascots are round blobs with big white eyes.

## Motion

Springy and a little bouncy. Headline words rise in one by one with an overshoot, mascots pop in after their neighbour word, then bob and blink on their own slow loops. Tapping a mascot makes it hop. Pills lift a pixel on hover and drop flat onto their edge when pressed.

## Components

Primary pill in yellow with ink outline and edge; secondary pill in cream with the same outline; the section tab as a tangerine pill sitting in the frame; inline mascots as small buttons.

## Do's and Don'ts

- Do keep mascots to three per headline, one per line at most.
- Do keep every pill outlined and edged in ink so it reads as pressable.
- Don't put text in blue or tangerine on cream; those colours are for shapes.
- Don't add gradients or glows; the warmth comes from flat yellow and cream.
