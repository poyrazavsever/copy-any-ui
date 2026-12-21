---
version: alpha
name: Splice
description: A calm, dense charcoal video-editor timeline, with tiny grey labels, hairline separators and clips in salmon, violet, teal and sage, each carrying its own thumbnail strip or waveform.
colors:
  canvas: "#232428"
  surface: "#2A2C31"
  surface-soft: "#313339"
  ink: "#E6E7EA"
  ink-muted: "#9A9DA5"
  primary: "#46B3C1"
  on-primary: "#0B1E22"
  clip-text: "#E07B5A"
  clip-violet: "#8E4BD6"
  clip-teal: "#3AA7B5"
  clip-audio: "#4E8C6A"
  playhead: "#4CC38A"
  hairline: "#34363C"
  error: "#F0595E"
  canvas-light: "#E9EAED"
  card-light: "#F6F6F8"
  on-light: "#1D1E22"
  on-light-muted: "#5D6069"
  hairline-light: "#D3D5DA"
  primary-light: "#1F7C88"
  on-primary-light: "#FFFFFF"
  error-light: "#B42A30"
typography:
  display-lg:
    fontFamily: IBM Plex Sans
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.2
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: IBM Plex Sans
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
  code:
    fontFamily: IBM Plex Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.2
rounded:
  xs: 2px
  sm: 4px
  md: 6px
  full: 9999px
spacing:
  xs: 4px
  sm: 6px
  md: 10px
  lg: 16px
motion:
  fast:
    duration: 100ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  base:
    duration: 200ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  slow:
    duration: 360ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 28px
    padding: 0 12px
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 28px
    padding: 0 10px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 8px
    shadow: none
  clip:
    backgroundColor: "{colors.clip-violet}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    height: 34px
  chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.xs}"
    height: 20px
    padding: 0 6px
  caption:
    textColor: "{colors.ink-muted}"
---

## Overview

The timeline of a desktop video editor, quiet enough to look at all day. Charcoal panels split by hairlines, rows of tiny grey icon buttons, a mono timecode in the middle of the toolbar, a fine-ticked ruler and a thin white playhead with a green flag. The colour lives only in the clips: salmon for titles, violet and teal for video with their thumbnail strips, sage for audio with a darker waveform. A preview monitor above shows whatever sits under the playhead.

## Colors

- **Canvas (#232428) and surface (#2A2C31):** the track area and the panels around it, separated by #34363C hairlines. In light mode a cool light grey with near-white panels.
- **Ink (#E6E7EA):** light grey labels and timecode; muted #9A9DA5 for track names and ruler numbers.
- **Clips:** text #E07B5A, video #8E4BD6 and #3AA7B5, audio #4E8C6A. Clips stay the same in both modes.
- **Playhead (#4CC38A):** the small flag on top of the white playhead line.
- **Primary (#46B3C1):** the export action and the focus ring, nothing else.

## Typography

IBM Plex Sans at 11 to 12px for every label: track names, clip filenames, menus. IBM Plex Mono for timecodes and ruler numbers. Nothing is larger than 15px; this is a tool, not a page.

## Layout

Monitor on top, toolbar under it (edit icons left, timecode centre, zoom right), an "Add track" row, the ruler, then four tracks: Text, Overlay, Main video, Audio. Track headers sit in a fixed column on the left with the name and three icons (lock, eye, speaker). Phones keep the same stack with icon-only headers and a narrower monitor.

## Elevation & Depth

Flat panels. Depth comes from stacking only: the playhead sits over the clips, the selected clip gets a white outline and handles, a locked track gets diagonal hatching over its clips.

## Shapes

4px corners on clips, buttons and the monitor; 2px on thumbnails and chips; round zoom thumb. Hairlines are 1px.

## Motion

Precise and immediate (100 to 200ms). The playhead runs while playing and loops; scrubbing on the ruler follows the pointer. Clips move and trim live with a snap line that flashes when an edge locks to the playhead or a neighbour. Splitting at the playhead opens a hairline gap that closes into two clips. Zooming eases the scale. Lock fades the hatching in, the eye dims a track, the speaker flattens the waveform.

## Components

Toolbar icon button: 26px square, grey icon, lighter on hover. Timecode: mono, "in — out". Zoom: minus, slider with a round white thumb, plus. Track header: name, lock, eye, speaker toggles. Clip: rounded block, filename label, thumbnail strip or waveform, handles when selected. Playhead: white line with a green flag.

## Do's and Don'ts

- Do keep labels tiny and grey; let the clips carry the colour.
- Do use mono for every timecode.
- Don't add gradients or shadows to panels.
- Don't use more than the four clip colours.
