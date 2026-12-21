---
version: alpha
name: Guild
description: A high-contrast black careers section with a big rolling role count, electric blue actions, sage team tags, mono salary bands and rows that open into an inline application.
colors:
  canvas: "#0C0C0C"
  surface: "#151515"
  surface-soft: "#1F1F1F"
  ink: "#F4F4F2"
  ink-muted: "#9D9D98"
  primary: "#3D5AFE"
  on-primary: "#FFFFFF"
  accent: "#A9C4A0"
  hairline: "#262626"
  error: "#FF6B5E"
  canvas-light: "#F5F4F0"
  card-light: "#FFFFFF"
  on-light: "#0C0C0C"
  on-light-muted: "#5E5E59"
  hairline-light: "#E0DED8"
  primary-light: "#2C45E0"
  on-primary-light: "#FFFFFF"
  error-light: "#C2322A"
typography:
  display-lg:
    fontFamily: Schibsted Grotesk
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.035em
  body-md:
    fontFamily: Schibsted Grotesk
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Schibsted Grotesk
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 14px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 120ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  base:
    duration: 240ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  slow:
    duration: 420ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 38px
    padding: 0 16px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 38px
    padding: 0 14px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 12px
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

The open-roles section of a careers page for a mid-sized software company. Black canvas, white type, one electric blue: it reads like a confident list rather than a brochure. The role count is the headline and rolls like a counter as you filter; every role is a row that opens in place, and applying never leaves the page.

## Colors

- **Canvas (#0C0C0C):** near black; in light mode an off-white (#F5F4F0).
- **Surface (#151515):** the opened role panel and the inputs.
- **Ink (#F4F4F2):** titles; muted (#9D9D98) for team, location and type.
- **Primary (#3D5AFE):** electric blue for Apply, active filters, the search highlight and the saved bookmark.
- **Accent (#A9C4A0):** sage, only for team tags.

## Typography

Schibsted Grotesk, bold and tightly tracked for the heading and role titles, regular for prose. JetBrains Mono for the count, salary bands, posting ages and keyboard hints.

## Layout

Heading block on top (kicker, "Open roles (12)", one line of copy), then a toolbar: search, filter chips and a sort switch. Below it a real table of roles with column labels: role and team, location, type, salary, save. On phones the columns fold into a title, a meta line and the salary under it.

## Elevation & Depth

None. Rows are separated by 1px hairlines, an opened role sits on the surface colour, and that is all the depth there is.

## Shapes

10px corners on buttons, inputs and the opened panel; full pills for chips and tags; square-ish 6px for keyboard hints.

## Motion

Quick and decisive. The count rolls digit by digit when filters change; filtered-out rows fold away and the rest slide up; changing the sort moves each row to its new place. A row opens with a height animation and its chevron turns. Bookmarks spring. Applying swaps the details for a short form, the upload stub fills, and Send lands on a drawn check. A line of office cities rolls under the heading.

## Components

Filter chip: pill with a check that slides in when active. Role row: title with sage team tag, location, type, mono salary, bookmark, chevron. Role panel: one-line pitch, responsibilities, process facts, Apply. Inline form: name, email, CV stub, Send.

## Do's and Don'ts

- Do show salary on every role, in mono.
- Do keep the count honest: it always equals the rows on screen.
- Don't use blue for decoration; it marks what you can act on.
- Don't open roles in a modal; they expand in the list.
