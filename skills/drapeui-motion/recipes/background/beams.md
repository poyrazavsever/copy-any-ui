---
name: beams
title: Beams
category: background
summary: Faint curved lines across a section, with a short light running along each now and then.
---

# Beams

Thin curves lead in from both sides of a section toward the middle. Now and then a short light runs along one, each line on its own beat, like signals moving through wires.

## Use it for

- A developer tool, an API or a data product: something that connects things.
- Not behind long text, and not more than once per page.

## Build it

CSS only, so it works in server components. Each curve is an SVG path drawn twice: once faint, once as a short dash (`pathLength="1"`, so the dash length is a share of the line) whose `stroke-dashoffset` is animated. The delays are spread so no two lights start together. The lines meet in the middle, where the words usually are, so a mask fades them out there. The SVG is cropped to fit (`xMidYMid slice`), not stretched: a stretched viewBox thins and thickens the strokes unevenly, and a non-scaling stroke breaks the dash length.

<!-- source: components/motion/beams.tsx -->
```tsx
import type { CSSProperties } from "react";

/**
 * Thin lines across a section with a short light running along each now and then, like
 * signals moving through wires. The lines are faint SVG paths; the light is a short dash on
 * a copy of each path, its offset animated, each on its own delay so they never pulse
 * together. Works in server components.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-beam { from { stroke-dashoffset: 1; } to { stroke-dashoffset: -0.2; } }
.drape-beams { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; pointer-events: none; overflow: visible;
  /* The lines meet behind the middle, where the words usually are: fade them out there. */
  -webkit-mask-image: radial-gradient(ellipse 34% 32% at 50% 50%, transparent 35%, #000 100%);
  mask-image: radial-gradient(ellipse 34% 32% at 50% 50%, transparent 35%, #000 100%); }
.drape-beams__line { stroke: color-mix(in oklab, var(--foreground, #000) 10%, transparent); stroke-width: 1; fill: none; }
.drape-beams__light {
  stroke: var(--beam-color, var(--primary, currentColor)); stroke-width: 1.6; fill: none; stroke-linecap: round;
  stroke-dasharray: 0.12 1.08; stroke-dashoffset: 1;
  animation: drape-beam var(--beam-period, 5s) var(--dui-ease-in-out, ease-in-out) infinite;
  animation-delay: calc(var(--i) * var(--beam-period, 5s) / -3.3);
  filter: drop-shadow(0 0 3px var(--beam-color, var(--primary, currentColor)));
}
@media (prefers-reduced-motion: reduce) {
  .drape-beams__light { animation: none; stroke-dashoffset: 1; opacity: 0; }
}
}
`;

/** Curves from the left and right edges that bend toward the middle. */
const PATHS = [
  "M0 60 C 260 60, 340 200, 500 200",
  "M0 160 C 220 160, 320 220, 500 220",
  "M0 300 C 240 300, 330 240, 500 240",
  "M1000 80 C 740 80, 660 200, 500 200",
  "M1000 200 C 780 200, 680 220, 500 220",
  "M1000 340 C 760 340, 670 240, 500 240",
];

interface BeamsProps {
  /** Colour of the running light. Defaults to the theme's primary. */
  color?: string;
  /** Seconds between two lights on one line, e.g. "7s". */
  period?: string;
  className?: string;
}

export function Beams({ color, period, className = "" }: BeamsProps) {
  const style = {
    ...(color ? { "--beam-color": color } : {}),
    ...(period ? { "--beam-period": period } : {}),
  } as CSSProperties;
  return (
    <svg
      aria-hidden
      className={`drape-beams ${className}`}
      style={style}
      viewBox="0 0 1000 400"
      // Slice, not stretch: a stretched viewBox would thin and thicken the strokes unevenly,
      // and a non-scaling stroke breaks the dash length the light runs on.
      preserveAspectRatio="xMidYMid slice"
    >
      <style href="drapeui-beams" precedence="drapeui">
        {css}
      </style>
      {PATHS.map((d) => (
        <path key={d} className="drape-beams__line" d={d} />
      ))}
      {PATHS.map((d, i) => (
        <path
          key={`light-${d}`}
          className="drape-beams__light"
          d={d}
          pathLength={1}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </svg>
  );
}
```

```tsx
<section className="relative isolate overflow-hidden">
  <Beams color="var(--primary)" period="6s" />
  …
</section>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `period` | `8s` | `5s` | `3.5s` |
| light | thin, no glow | the default | longer dash, stronger glow |

## Accessibility

- Decoration only (`aria-hidden`).
- With reduced motion the lights don't run; the faint lines stay.
