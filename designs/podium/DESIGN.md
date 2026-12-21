---
version: alpha
name: Podium
description: A storybook quiz-game leaderboard set in a flat vector countryside of sage sky, rounded green hills and puffy clouds, with a chunky outlined wordmark, a pale sky-blue game window in a thick leaf-green bezel, cream pill rows and one saturated blue row for you.
colors:
  canvas: "#E6F3EA"
  surface: "#FFFDF5"
  surface-soft: "#DCEEFA"
  ink: "#173248"
  ink-muted: "#4B6072"
  primary: "#1F6FC4"
  on-primary: "#FFFFFF"
  sky: "#8DCBA2"
  hill: "#4E9E68"
  bezel: "#BFE6B0"
  wordmark-outline: "#1F5A36"
  gold: "#F2B632"
  silver: "#AEBBC8"
  bronze: "#D98B4E"
  hairline: "#D3E5D9"
  error: "#C23A2B"
  canvas-dark: "#0F2019"
  card-dark: "#18302A"
  on-dark: "#E8F4EC"
  on-dark-muted: "#A6BEAF"
  hairline-dark: "#2A4639"
  primary-dark: "#7DB8F5"
  on-primary-dark: "#0A2440"
  error-dark: "#FF8B7B"
typography:
  display-lg:
    fontFamily: Nunito
    fontSize: 40px
    fontWeight: 900
    lineHeight: 1
    letterSpacing: 0.02em
  body-md:
    fontFamily: Nunito
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.45
  label:
    fontFamily: Nunito
    fontSize: 13px
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: 0.04em
  code:
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 8px
  md: 12px
  lg: 28px
  full: 9999px
spacing:
  sm: 6px
  md: 12px
  lg: 20px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 340ms
    timingFunction: cubic-bezier(0.34, 1.5, 0.64, 1)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.34, 1.4, 0.64, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 14px
    typography: "{typography.label}"
    shadow: 0 3px 0 #164F8C
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 14px
    borderWidth: 2px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 18px
    borderWidth: 10px
    borderColor: "{colors.bezel}"
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    height: 26px
    padding: 0 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The weekly leaderboard of a kids' quiz game, drawn like a page from a picture book. A flat vector countryside fills the frame: sage sky, layered rounded hills, a round bushy tree, puffy white clouds, a bird gliding over and daisies in the grass. In front of it sits the game window, a pale sky-blue screen in a thick leaf-green bezel, under a chunky white wordmark with a dark green outline. Rows are cream pills; yours is the one saturated blue bar. Playful, bright and friendly, never a dark gaming UI.

## Colors

- **Sky (#8DCBA2) and hills (#4E9E68):** the landscape, in four greens from pale to deep; at night (dark mode) they sink to pine and moss under a deep green sky.
- **Canvas (#E6F3EA):** the theme canvas; the game window itself is pale blue (#E7F4FB).
- **Surface (#FFFDF5):** cream rows with a 3px darker cream underside.
- **Ink (#173248):** a deep blue-grey for names; muted (#4B6072) for captions.
- **Primary (#1F6FC4):** the player's own row, the in-window heading and the main button, always with white text.
- **Medals:** gold #F2B632, silver #AEBBC8 and bronze #D98B4E crowns for the top three only.
- **Chips (#DCEEFA):** pale blue boxes with blue numbers for time and score.

## Typography

Nunito everywhere: 900 for the outlined wordmark and in-window heading, 800 small caps for names and labels, 600 for body. Numbers use tabular figures so scores line up as they roll.

## Layout

A centred column: the wordmark, then the bezelled game window holding a short heading, the period tabs, seven rows and a footer button. Round rimmed icon buttons sit at the bottom right of the frame on wide screens and beside the window's footer on phones. The landscape is pinned behind and never scrolls.

## Elevation & Depth

No blur shadows. Depth is the picture-book kind: a solid 3px underside on rows and buttons, a lift of 2px on hover, and layered hills that overlap each other.

## Shapes

28px rounded bezel, 12px rounded rows and buttons, 8px chips, fully round icon buttons with 5px green rims, and soft blob shapes for hills, clouds and the tree crown.

## Motion

Bouncy and short. Rows slide into their new order with a FLIP move when the period changes or you overtake someone, scores roll up digit by digit, rows lift on hover, buttons squash on press. Ambient: clouds drift, the bird glides across the sky and the tree crown sways. All of it rests in thumbnails and with reduced motion.

## Components

Leader row: crown or rank badge, avatar tile with a drawn face, small-caps name, time chip, score chip. Your row: blue bar, white text, darker blue chips and a Result button that unfolds your round breakdown. Period tabs: cream segmented pill with a blue thumb. Round icon button: white disc, 5px green rim, a sound badge on the gamepad. Rewards popover: cream card with three prize rows and progress bars.

## Do's and Don'ts

- Do keep the landscape flat: solid fills, no gradients on hills, no textures.
- Do give only the player's row the saturated blue.
- Don't use dark panels, neon or glows; this is a daytime picture book.
- Don't let the wordmark lose its outline; it is the game's voice.
