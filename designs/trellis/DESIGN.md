---
version: alpha
name: Trellis
description: A light, tidy project board on a soft mint-grey backdrop, with a white app window, a slim icon rail, butter-yellow active pills and four fully tinted pastel columns of white task cards with thin teal progress bars.
colors:
  canvas: "#FFFFFF"
  backdrop: "#C9DDD6"
  surface: "#FFFFFF"
  surface-soft: "#F3F5F4"
  ink: "#1C2321"
  ink-muted: "#5E6866"
  primary: "#187A72"
  on-primary: "#FFFFFF"
  highlight: "#F7D95C"
  on-highlight: "#2A2406"
  todo: "#F8D9EC"
  doing: "#FBE1C6"
  review: "#CDEFF6"
  done: "#E3DDF8"
  hairline: "#E6EAE8"
  error: "#C2410C"
  canvas-dark: "#14181A"
  card-dark: "#1D2326"
  on-dark: "#E9EEEC"
  on-dark-muted: "#9AA6A3"
  hairline-dark: "#2C3437"
  primary-dark: "#4CC3B8"
  on-primary-dark: "#0A2A27"
  error-dark: "#FF9A6E"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.015em
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 6px
  md: 12px
  lg: 14px
  xl: 20px
  full: 9999px
spacing:
  sm: 6px
  md: 10px
  lg: 16px
motion:
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 260ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.on-highlight}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 30px
    padding: 0 10px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 12px
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  badge:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 20px
    padding: 0 7px
  input:
    rounded: "{rounded.sm}"
    height: 30px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The board view of a small agency's project tool. A white app window with 20px corners floats on a soft mint-grey backdrop. A slim icon rail on the left, a header with the project name, client and timeline, a row of view tabs, a toolbar, and then four columns that are fully tinted pastel panels: pink To Do, peach In Progress, sky In Review, lavender Completed. Clean, light and easy-going; colour lives in the columns, never in the cards.

## Colors

- **Backdrop (#C9DDD6):** mint grey around the window; in dark mode a deep slate (#0E1214).
- **Canvas (#FFFFFF):** the app window; cards are white too, set apart by a 1px hairline (#E6EAE8).
- **Columns:** pink #F8D9EC, peach #FBE1C6, sky #CDEFF6, lavender #E3DDF8, each with a stronger dot for its header. In dark mode they become low tints of the same hues.
- **Highlight (#F7D95C):** butter yellow for the active rail icon, the active tab and the Add New pill, with dark ink on it.
- **Primary (#187A72):** teal for the logo tile and the thin progress bars.
- **Priority chips:** Low pale green, Medium pale yellow, High pale peach with burnt orange text.

## Typography

Inter throughout: 600 for the project title and card titles, 500 for labels and tabs, 400 for notes. Geist Mono, small, for percentages and counts.

## Layout

Rail (56px), then a header block, tabs and toolbar, then the board. Four equal columns on wide screens; on phones the rail hides and the columns become a horizontal strip that snaps one column at a time. The List view shows the same cards as rows with real columns.

## Elevation & Depth

Almost flat: cards sit on a hairline with no shadow. Only a card being dragged lifts, tilts 3 degrees and casts a soft neutral shadow.

## Shapes

20px window, 14px columns, 12px cards, 6px chips and inputs, full pills for active tabs and Add New, round avatars with a white ring.

## Motion

Quick and soft. A picked card lifts and tilts, the gap it will drop into opens smoothly, dropping in Completed fills its bar to 100%, new cards slide in at the top of To Do, and switching Board and List cross-fades with a short rise. The yellow tab pill slides between tabs.

## Components

Task card: priority chip, title, one-line note, progress label with a thin teal bar, footer with avatars, file and comment counts. Column: tinted panel, dot, label, count, more button. Rail icon: 36px square, yellow pill when active. Add New: yellow pill with a plus.

## Do's and Don'ts

- Do keep cards white in every column; the column carries the colour.
- Do keep progress bars teal regardless of the column.
- Don't add shadows to resting cards.
- Don't use the yellow for anything that is not active or the main action.
