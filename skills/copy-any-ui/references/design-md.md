# Writing a DESIGN.md for copy-any-ui

A DESIGN.md is YAML front matter (the tokens) followed by Markdown prose (the reasoning). copy-any-ui reads the [DESIGN.md format](https://github.com/google-labs-code/design.md) from Google Labs. This page lists what copy-any-ui uses.

You can start from the template below, or from the closest gallery design at `https://raw.githubusercontent.com/poyrazavsever/copy-any-ui/main/designs/<name>/DESIGN.md` if you can fetch it.

## Template

```markdown
---
version: alpha
name: Harbor
description: A calm, nautical interface in deep navy and sea-glass teal.
colors:
  canvas: "#F7FAFB"          # page background
  surface: "#FFFFFF"         # cards and popovers
  surface-soft: "#EDF3F5"    # secondary, muted, accent
  ink: "#10212B"             # text
  ink-muted: "#4F6470"       # secondary text, 4.5:1 on canvas
  hairline: "#D6E1E6"        # borders and inputs
  primary: "#0F6E7A"
  on-primary: "#FFFFFF"
  error: "#C2352B"
  # The other mode. A light design lists -dark tokens; a dark design lists -light ones.
  canvas-dark: "#0B161C"
  on-dark: "#E4EEF2"          # text; not ink-dark, which is ignored
  primary-dark: "#4FC3CF"
  on-primary-dark: "#062126"
  error-dark: "#F2766B"
typography:
  display-lg:
    fontFamily: Sora
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.02em
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 6px
  md: 10px
  lg: 16px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 120ms
    timingFunction: ease-out
  base:
    duration: 200ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  slow:
    duration: 320ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 18px
    shadow: 0 1px 2px rgba(16, 33, 43, 0.12)
  input:
    height: 40px
    padding: 0 12px
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: 0 1px 2px rgba(16, 33, 43, 0.05), 0 8px 24px rgba(16, 33, 43, 0.06)
    borderWidth: 0
  badge:
    rounded: 999px
    padding: 2px 10px
---

## Overview
Calm and nautical. Generous space, quiet surfaces, one confident teal action.

## Colors
...

## Typography
...

## Layout
...

## Elevation & Depth
Soft and low: cards float on a faint shadow with no outline.

## Shapes
...

## Motion
Calm and smooth: things ease into place without bouncing.

## Components
...

## Do's and Don'ts
...
```

Keep the sections in this order. Omit the ones you have nothing to say in.

## Colour names copy-any-ui recognises

| Role | Names, most specific first |
| --- | --- |
| background | `background`, `canvas`, `bg`, `page` |
| foreground | `foreground`, `ink`, `text`, `on-canvas` |
| card / popover | `card`, `surface`, `surface-elevated` |
| primary | `primary`, `brand`, `action`, `accent` |
| primary text | `primary-foreground`, `on-primary`, `on-brand` |
| secondary / muted / accent | `secondary`, `surface-soft`, `canvas-soft`, `surface-muted` |
| muted text | `muted-foreground`, `ink-muted`, `text-muted`, `ink-subtle` |
| border / input | `border`, `hairline` |
| destructive | `destructive`, `error`, `danger` |

Anything missing is derived from the palette.

**The other mode.**
- **Suffixes.** In a light design, use `canvas-dark`, `card-dark`, `on-dark` (text), `muted-foreground-dark`, `hairline-dark`, `primary-dark`, `on-primary-dark` and `error-dark`. A dark design uses the same names with `-light`. Other names, such as `ink-dark` or `surface-soft-dark`, are ignored without a warning.
- **What tells copy-any-ui the base mode:** the lightness of the background.
- **Without these tokens,** copy-any-ui builds the other mode itself, which usually needs more contrast adjustments.

## Motion

- **Motion tokens** (`duration`, `timingFunction`, optional `delay`) set the durations and easings directly. Name them `fast`, `base` and `slow`. A `linear(...)` curve in a token named `spring`, `bounce` or `elastic` becomes the spring.
- **The preset** (calm, lively or springy) fills in whatever the tokens leave out, such as entrance springs. copy-any-ui picks it from the words in `description` and the Motion section, e.g. "settle softly" is calm, "bouncy" is springy. The report names the preset and the words it found, even when tokens set the timing.

## Type

- **Fonts.**
  - copy-any-ui reads the families from `typography` to set `--font-sans`, `--font-heading` and `--font-mono`.
  - Use fonts that are on Fontsource or Google Fonts.
  - copy-any-ui swaps proprietary fonts for open ones.
- **Scale.**
  - Token names are matched by how they start, so `body-md` and `label-sm` count.
  - A `body…` token sets the base size.
  - `label…`, `caption…` and `small…` set the small size.
  - `display…`, `headline…`, `title…` and `h1`–`h6` map to the heading steps, with their weight and letter spacing.

## Components

| Token | copy-any-ui uses |
| --- | --- |
| `button-primary` (or `button`) | `height` (all sizes scale from it), `padding`, `rounded`, `typography` weight and letter spacing |
| `input` (or `text-field`) | `height`, `padding`, `rounded` |
| `card` | `padding`, `rounded` |
| `badge` (or `chip`, `tag`) | `padding`, `rounded`, `height` |

All four also take three copy-any-ui extensions:

- `shadow`: a CSS box-shadow, or `none`.
- `borderWidth`: e.g. `1px`, or `0`.
- `borderColor`: a colour reference, or `var(--border)` / `var(--foreground)` to follow light and dark mode.

The official linter warns about these extensions, under the rule `broken-ref` ("not a recognized component sub-token"). That's expected, and copy-any-ui reads them.

## Check it

```sh
npx -y -p @google/design.md designmd lint DESIGN.md
npx copy-any-ui apply DESIGN.md --dry-run
```

- **Lint:** fix every error. Warnings about colours no component references, or about the copy-any-ui extensions, are fine.
- **Dry run:** check the contrast line. More than a few text adjustments means the palette needs work: darken muted text, or pick a deeper primary.
