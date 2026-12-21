---
version: alpha
name: Quire
description: A bold, literary three-colour e-reader. Warm greige paper, near-black screens and one signal red, a classic book serif set big and tight, tiny grotesk labels with decimal numbering, and flat graphic book covers built from eyes, keyholes and stripes.
colors:
  canvas: "#D8CFC0"
  surface: "#EDE6DA"
  surface-soft: "#E3DACB"
  ink: "#121010"
  ink-muted: "#554D44"
  primary: "#121010"
  on-primary: "#EDE6DA"
  accent: "#E3241A"
  on-accent: "#FFFFFF"
  page: "#FBF8F2"
  tan: "#B98A5B"
  mustard: "#E8B92E"
  cobalt: "#2B4C9B"
  hairline: "#C6BCAB"
  error: "#B3150D"
  canvas-dark: "#121010"
  on-dark: "#EDE6DA"
  primary-dark: "#EDE6DA"
  on-primary-dark: "#121010"
  error-dark: "#FF6A5E"
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.015em
  headline:
    fontFamily: Newsreader
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.15
  reading:
    fontFamily: Newsreader
    fontSize: 11.5px
    fontWeight: 400
    lineHeight: 1.5
  body-md:
    fontFamily: Inter Tight
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Inter Tight
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
  code:
    fontFamily: Geist Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
rounded:
  sm: 2px
  md: 14px
  lg: 28px
  full: 9999px
spacing:
  sm: 8px
  md: 14px
  lg: 22px
motion:
  fast:
    duration: 160ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  base:
    duration: 340ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 640ms
    timingFunction: cubic-bezier(0.65, 0, 0.35, 1)
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 18px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 32px
  tab:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 26px
    padding: 0 12px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  chip:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 0 10px
  caption:
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
---

## Overview

A reading app with an editorial, poster-like system of exactly three colours: warm greige paper, near-black and a single signal red that is allowed to fill a whole screen. Titles are a classic book serif, big, bold and tight; everything around them is tiny grotesk with decimal numbering (0.1, 0.2). Covers are flat graphic shapes, eyes and keyholes and stripes, never photos. Bold, literary, high contrast.

## Colors

- **Greige (#D8CFC0) and paper (#EDE6DA):** the backdrop and light screens.
- **Ink (#121010):** near-black for the library screen, active tabs and the page counter pill.
- **Signal red (#E3241A):** the Explore pill, the bookmark ribbon and dot, and the third reading theme, which floods the reader in red with white pages.
- **Page (#FBF8F2):** the pages themselves, a shade whiter than the paper.
- **Cover colours:** tan (#B98A5B), mustard (#E8B92E) and cobalt (#2B4C9B), only inside cover art and spines.

## Typography

Newsreader, a bookish serif: 600 for titles (30px reader title, 20px headlines) with -0.015em tracking, 400 at 11.5px for page text, justified, with a drop cap at chapter starts. Inter Tight for UI labels at 11 to 13px, with decimal numbers (0.1) and tabular page counts. Geist Mono only for the page counter.

## Layout

Two panels on the greige backdrop. Left, a black library screen: wordmark, "Books of the month" as a numbered list with hairlines and circled arrows, a red Explore pill, then the chosen book's cover with fanned spines. Right, the reader: numbered pill tabs, theme dots and bookmark at the top, an epigraph, the fanned page stack with a black counter pill, then title, page count and chapter circles. The reader shows one page in narrow frames and a two-page spread when the frame is wide, chosen with container queries. On phones the library drops below the reader.

## Elevation & Depth

The page stack is the only thing with depth: two sheets behind the front page, rotated a few degrees, each with a soft short shadow. Screens and pills are flat.

## Shapes

28px corners on screens, full pills for tabs, buttons and the counter, circles for chapter numbers and arrows, almost square (2px) corners on pages and covers.

## Motion

Pages turn with a 3D fold around the spine (640ms, in-out). The reader recolours in 640ms when the theme changes; the cover crossfades and the spines fan out when the book changes. The bookmark ribbon drops in from the page top. Tabs slide their black fill.

## Components

Numbered tab: 26px pill with "0.1", filled black when active. Library row: decimal number, serif title, circled arrow, hairline under. Page counter: black pill "24/212" over the bottom of the stack. Chapter circle: 26px outline circle with the number, filled when current. Theme dot: 18px circle in the theme colour with a ring when chosen.

## Do's and Don'ts

- Do keep to three colours in the interface; cover art may add mustard and cobalt.
- Do set titles big in the serif and everything else small in the grotesk.
- Don't round pages or covers; they are paper.
- Don't add gradients or glows; red is flat and loud on its own.
