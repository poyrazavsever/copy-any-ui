---
name: perspective-grid
title: Perspective grid
category: background
summary: A floor of grid lines stretching to the horizon and gliding slowly toward you.
---

# Perspective grid

A floor of grid lines stretches away to a horizon and glides slowly toward you, fading out in the distance: the look of a launch page or a synth album cover.

## Use it for

- A launch, event or gaming hero with a bold, retro feel.
- Not for calm or serious brands, and not behind body text.

## Build it

CSS only, so it works in server components. One plane, tilted back with `perspective` and `rotateX`, covered in a line pattern whose `background-position` slides by exactly one cell per loop, so there's no seam. A mask fades it out toward the horizon. Put the horizon below the text (64% by default), so lines don't run under the words.

<!-- source: components/motion/perspective-grid.tsx -->
```tsx
import type { CSSProperties } from "react";

/**
 * A floor of grid lines stretching to the horizon and gliding slowly toward you, the look
 * of a launch page or a synth album cover. One plane, tilted with perspective, its line
 * pattern sliding by exactly one cell so the loop has no seam, and fading out toward the
 * horizon. Only the background position moves. Works in server components.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-pgrid { to { background-position: 0 var(--pg-cell, 48px); } }
.drape-pgrid { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; perspective: var(--pg-perspective, 320px); }
.drape-pgrid__floor {
  position: absolute; left: -50%; right: -50%; top: var(--pg-horizon, 64%); height: 120%;
  transform-origin: 50% 0; transform: rotateX(var(--pg-tilt, 70deg));
  background-image:
    linear-gradient(to right, var(--pg-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--pg-line) 1px, transparent 1px);
  background-size: var(--pg-cell, 48px) var(--pg-cell, 48px);
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 35%);
  mask-image: linear-gradient(to bottom, transparent, #000 35%);
  animation: drape-pgrid var(--pg-period, 3s) linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .drape-pgrid__floor { animation: none; }
}
}
`;

interface PerspectiveGridProps {
  /** Line colour. Defaults to a faint primary. */
  color?: string;
  /** Seconds for the floor to move one cell. Slower is calmer. */
  period?: string;
  className?: string;
}

export function PerspectiveGrid({ color, period, className = "" }: PerspectiveGridProps) {
  const style = {
    "--pg-line": color ?? "color-mix(in oklab, var(--primary, currentColor) 45%, transparent)",
    ...(period ? { "--pg-period": period } : {}),
  } as CSSProperties;
  return (
    <div aria-hidden className={`drape-pgrid ${className}`} style={style}>
      <style href="drapeui-perspective-grid" precedence="drapeui">
        {css}
      </style>
      <div className="drape-pgrid__floor" />
    </div>
  );
}
```

```tsx
<section className="relative isolate min-h-[34rem] overflow-hidden">
  <PerspectiveGrid color="oklch(0.7 0.18 285 / 0.5)" period="3s" />
  …
</section>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `period` | `6s` | `3s` | `1.8s` |
| `--pg-tilt` | `60deg` | `70deg` | `76deg` |
| `--pg-horizon` | `70%` | `64%` | `58%` |

## Accessibility

- Decoration only (`aria-hidden`).
- With reduced motion the floor holds still.
