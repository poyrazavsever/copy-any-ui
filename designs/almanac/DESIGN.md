---
version: alpha
name: Almanac
description: A calm, editorial changelog on paper-white stock. Black ink, a serif for headlines, a sturdy grotesk for the facts, and one signal red that marks what is new and where you are.
colors:
  canvas: "#FBFAF7"
  surface: "#FFFFFF"
  surface-soft: "#F2F0EA"
  ink: "#141414"
  ink-muted: "#5F5D58"
  primary: "#141414"
  on-primary: "#FBFAF7"
  accent: "#E5383B"
  accent-ink: "#C42B2E"
  hairline: "#E2DFD7"
  error: "#B8292C"
  canvas-dark: "#0F0F0E"
  card-dark: "#171715"
  on-dark: "#EDEBE6"
  primary-dark: "#EDEBE6"
  on-primary-dark: "#0F0F0E"
  error-dark: "#FF7A7C"
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 42px
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Newsreader
    fontSize: 26px
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.06em
  code:
    fontFamily: IBM Plex Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 2px
  md: 4px
  lg: 4px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  base:
    duration: 320ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  slow:
    duration: 560ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 14px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    borderWidth: 1px
    borderColor: var(--border)
  card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 20px
    shadow: none
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 22px
    padding: 0 7px
  input:
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 12px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

A product changelog set like a Swiss editorial page: a quiet paper-white sheet, a sticky rail of versions and dates on the left, and releases on the right, each with tag chips, a serif headline, a short paragraph and a list of changes. Big releases get a small drawn illustration. The tone is calm and exact; the only colour is a signal red that marks the newest release, the "New" tag and the version you are reading.

## Colors

- **Canvas (#FBFAF7):** warm paper white; in dark mode a near-black (#0F0F0E) with warm off-white ink.
- **Ink (#141414):** headlines, body and the primary button. Muted ink (#5F5D58) for dates and captions.
- **Accent (#E5383B):** the signal red, used for marks only: the rail indicator, the live dot, the "New" chip's square. Red text uses the deeper accent-ink (#C42B2E) so it reads at small sizes.
- **Hairline (#E2DFD7):** the rules between releases and around inputs.

## Typography

Newsreader for the page title and every release headline: medium weight, slightly tight. Inter for prose, dates and chips; chips and small labels are upper-case with open tracking. IBM Plex Mono for version numbers and the update count.

## Layout

A header with the title, the update count and the subscribe field, then two columns: a 200px rail and the scrolling list of releases. Releases are separated by a full-width hairline, never boxed. On phones the rail turns into a horizontal strip of versions above the list, and the subscribe field moves to the end of the list.

## Elevation & Depth

Flat. Depth comes from rules and white space; illustrations sit on the soft surface with a hairline, no shadows.

## Shapes

Sharp: 4px on buttons, inputs and illustrations, 2px on chips. The red indicator is a plain 2px bar.

## Motion

Calm and quiet. On entry the title rises, the rail lists in, and the update count ticks up to its total. Releases fade up as they scroll into view; the rail indicator glides to the release you are reading. Filtering by tag reflows the list: releases that stay glide to their new place, new ones fade in. The live dot on the newest release breathes, and the illustrations loop slowly.

## Components

Version rail with a moving red indicator. Tag chips (New, Improved, Fixed) with counts, used as filters. Release block: version, date, copy-link button, headline, prose, change list with tag labels. Subscribe field with inline validation and a success state.

## Do's and Don'ts

- Do keep red for marks and the "New" tag; never a red button.
- Do date every release and keep the newest at the top.
- Don't box releases into cards; use rules and space.
- Don't use more than one illustration per release.
