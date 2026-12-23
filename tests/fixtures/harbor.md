---
version: alpha
name: Harbor
description: A calm, sea-washed interface with deep navy ink and a single coral accent.
colors:
  primary: "#1E4E79"
  on-primary: "#FFFFFF"
  accent: "#FF7A59"
  canvas: "#F6F8FA"
  ink: "#10243A"
  hairline: "#D9E1E8"
typography:
  body-md:
    fontFamily: Nunito Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 6px
  md: 12px
spacing:
  sm: 8px
  md: 16px
motion:
  enter:
    duration: 240ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
---

## Overview

Quiet and confident. The coral accent is the only loud thing on the page.

## Colors

- **Primary (#1E4E79):** navy for actions and links.
- **Accent (#FF7A59):** coral, used sparingly.
