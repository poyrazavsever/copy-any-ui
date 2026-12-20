---
version: alpha
name: Roster
description: A dark team section set as a column of large names; the one you point at lights up, its role rises in beside it and a drawn portrait wipes into view.
colors:
  canvas: "#121211"
  surface: "#1A1A18"
  ink: "#F3F1EC"
  ink-muted: "#8E8B84"
  primary: "#F3F1EC"
  on-primary: "#121211"
  accent: "#FF9466"
  hairline: "#2A2A27"
  error: "#FF7A6B"
  canvas-light: "#EDEBE6"
  card-light: "#F6F5F1"
  on-light: "#151514"
  primary-light: "#151514"
  on-primary-light: "#F3F1EC"
  error-light: "#B3261E"
typography:
  display-lg:
    fontFamily: Schibsted Grotesk
    fontSize: 46px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: -0.035em
  body-md:
    fontFamily: Onest
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Onest
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: Red Hat Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  lg: 14px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 260ms
    timingFunction: ease
  base:
    duration: 480ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
  slow:
    duration: 900ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 36px
    padding: 0 16px
  name:
    textColor: "{colors.ink-muted}"
    typography: "{typography.display-lg}"
  name-active:
    textColor: "{colors.ink}"
  portrait:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
  index:
    textColor: "{colors.accent}"
    typography: "{typography.code}"
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The team page of a small studio, reduced to its names. A near-black panel holds one centred column of names in large grotesque type, all in a soft grey. Move along them and each one steps forward in white; on its left the person's role and city rise into place, on its right a drawn portrait wipes up over the last one. No grid of headshots, no cards. For agencies, studios and companies small enough that every name deserves to be read.

## Colors

- **Canvas (#121211):** a warm near-black, the whole panel.
- **Ink (#F3F1EC):** warm off-white for the active name and roles.
- **Ink-muted (#8E8B84):** the resting colour of every other name; still readable, never faded out.
- **Accent (#FF9466):** a soft coral, only for the "05 / 08" index above the role. In light mode it darkens to rust (#B04A1F).
- **Portrait colours:** each portrait has its own muted backdrop and clothing colour (moss, sand, clay, slate, plum, mustard, teal); these are illustration colours, not UI colours.
- **Light mode:** warm paper grey (#EDEBE6) with near-black names.

## Typography

Schibsted Grotesk SemiBold for the names, set large and tight (-0.035em), 46px on desktop and 30px on phones. Onest for the role, city and footer. Red Hat Mono for the index and the headcount line.

## Layout

A thin header row (studio / the team, headcount) and footer row (open roles, one button) frame a three-column middle: role on the left, names in the centre, portrait on the right. The active name shifts 12px to the right. On phones the side columns disappear and tapping a name opens its role and a small portrait right under it.

## Elevation & Depth

None. The panel is flat; portraits are flat illustrations with rounded corners. Hairlines separate the header and footer.

## Shapes

Portraits are 4:5 with 14px corners, drawn from soft round shapes: no faces, just head, hair, ears and shoulders. Buttons are pills.

## Motion

Calm and deliberate. Name colour changes over 260ms and the active name glides 12px sideways. The role and city rise from behind a mask, a few lines in sequence. The new portrait wipes up from the bottom over the old one in 620ms while it settles from a slight zoom. Nothing loops. With reduced motion, swaps are instant.

## Components

- **Name:** a large button; hover, focus or tap makes it active. Up and down arrows move through the list.
- **Role block:** index in mono coral, role in semibold, city and start year in muted text.
- **Portrait card:** stylised SVG person on a coloured ground.
- **Inline detail (mobile):** portrait thumbnail and role under the tapped name.

## Do's and Don'ts

- Do keep resting names readable; dim them to grey, not to near-invisible.
- Do draw portraits as soft shapes in a shared style; never mix in photos.
- Do keep coral for the index only.
- Don't add bios, social icons or cards around the names; the list is the design.
