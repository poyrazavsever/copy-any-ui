---
version: alpha
name: Versus
description: A dark navy plan comparison with slate surfaces, one mint signal, mono values, checks that draw themselves column by column and a highlight slab that slides to the plan you point at.
colors:
  canvas: "#0B1020"
  surface: "#121A2E"
  surface-soft: "#1A2440"
  ink: "#E8ECF5"
  ink-muted: "#8E9AB5"
  primary: "#5EF2B5"
  on-primary: "#04140D"
  accent: "#5EF2B5"
  hairline: "#222C45"
  error: "#FF7A85"
  canvas-light: "#FFFFFF"
  on-light: "#0B1020"
  card-light: "#F4F6FA"
  muted-foreground-light: "#55607A"
  hairline-light: "#E1E5EE"
  primary-light: "#0B1020"
  on-primary-light: "#5EF2B5"
  error-light: "#C4283A"
typography:
  display-lg:
    fontFamily: Outfit
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: -0.03em
  price:
    fontFamily: Outfit
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: -0.03em
  body-md:
    fontFamily: Outfit
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Outfit
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  code:
    fontFamily: Spline Sans Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 8px
  md: 12px
  lg: 16px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  slow:
    duration: 640ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 40px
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
    padding: 20px
    shadow: none
    borderWidth: 1px
    borderColor: var(--border)
  badge:
    rounded: "{rounded.full}"
    padding: 2px 8px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The compare-plans section of a design tool's pricing page. A dark navy canvas, three plan columns side by side and every feature on its own row, so the decision reads like a spreadsheet rather than a brochure. Mint marks what matters: included features, the recommended plan and the main button.

## Colors

- **Canvas (#0B1020):** deep navy. Light mode is crisp white with navy ink.
- **Surface (#121A2E) and surface-soft (#1A2440):** slate steps for the highlight slab, group headers and secondary buttons.
- **Primary (#5EF2B5):** mint, for the main button, checks and the ribbon. In light mode the button turns navy with mint text and checks turn a deeper green (#087A55) so they keep their contrast on white.
- **Ink-muted (#8E9AB5):** feature names, dashes and footnotes.

## Typography

Outfit for headings, plan names and prices: geometric, semibold, tight. Spline Sans Mono for every value in the grid (limits, sizes, counts) and for the billing badge, so numbers line up in their columns.

## Layout

A heading with the billing toggle, then the table: a feature column of about a third of the width and three equal plan columns. The header row with names, prices and buttons sticks to the top while the rows scroll under it. Features are grouped (Core, Collaboration, Security) under collapsible group rows. Below about 640px the table becomes a segmented plan picker and a single list for the chosen plan.

## Elevation & Depth

Flat. A slate slab with a 1px border sits behind the column in focus and slides between columns; rows are divided by hairlines only.

## Shapes

16px corners for the slab and cards, 12px for buttons, full pills for the toggle and badges. Checks are drawn with round caps.

## Motion

Lively but orderly. On entrance the checks draw themselves one column after another. Switching to yearly rolls every price digit to its new value and pops the save badge. Pointing at or focusing a plan slides the slab across; groups fold open and shut with their height. A thin mint light runs along the top of the recommended column.

## Components

Billing toggle with a sliding thumb and a save badge. Plan header: name, rolling price, one line of description and a button. Ribbon on the recommended plan. Group row with a chevron. Feature row with a check, a dash or a mono value per plan. Mobile plan picker.

## Do's and Don'ts

- Do align every value to its column; never wrap a value onto two lines.
- Do keep mint for included features, the ribbon and the one main button.
- Don't use crosses for missing features; a muted dash is enough.
- Don't hide the price while comparing: the header stays on screen.
