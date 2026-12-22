---
name: grain
title: Grain
category: background
summary: A fine film-grain texture over a surface, optionally flickering like film.
---

# Grain

A fine noise texture over a flat surface or gradient. It takes away the plastic, digital look and stops gradients from banding. Animated, it shifts a few times a second like film.

## Use it for

- Heroes with gradients or an [aurora](aurora.md), large colour blocks, posters and cards with photos.
- Not over small text or UI controls. Not everywhere: one or two surfaces per page.

## Build it

The noise is an SVG `feTurbulence` filter, inlined as a data URL and tiled, so there's no image to ship. It blends with `mix-blend-mode: overlay`, which works on light and dark surfaces. Animation moves the layer in steps with `transform` only. Works in server components.

The parent needs `relative isolate`; the layer sits behind the parent's content.

<!-- source: components/motion/grain.tsx -->
```tsx
import type { CSSProperties } from "react";

/**
 * A fine film-grain texture laid over a surface. The noise is an inline SVG
 * (feTurbulence) used as a tiled background, so there is no image to ship.
 * Put it inside a `relative isolate` parent; it sits behind the parent's content.
 */
const noise = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;

const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-grain {
  0% { transform: translate(0, 0); }
  20% { transform: translate(-6%, 4%); }
  40% { transform: translate(5%, -7%); }
  60% { transform: translate(-3%, -4%); }
  80% { transform: translate(7%, 6%); }
}
.drape-grain > span {
  position: absolute;
  inset: -10%;
  background-image: url("data:image/svg+xml,${encodeURIComponent(noise)}");
  background-size: var(--grain-size, 180px);
}
@media (prefers-reduced-motion: no-preference) {
  .drape-grain[data-animated] > span {
    animation: drape-grain 0.9s steps(1) infinite;
  }
}
}
`;

interface GrainProps {
  /** How visible the grain is, from 0 to 1. 0.06–0.15 reads as texture, not dirt. */
  strength?: number;
  /** Shift the grain a few times a second, like film. */
  animated?: boolean;
  /** Tile size, e.g. "180px". Bigger tiles mean coarser grain. */
  size?: string;
  className?: string;
}

export function Grain({ strength = 0.12, animated = false, size, className = "" }: GrainProps) {
  return (
    <div
      aria-hidden
      data-animated={animated ? "" : undefined}
      className={`drape-grain pointer-events-none absolute inset-0 -z-10 overflow-hidden mix-blend-overlay ${className}`}
      style={{ opacity: strength, ...(size ? { "--grain-size": size } : {}) } as CSSProperties}
    >
      <style href="drapeui-grain" precedence="drapeui">
        {css}
      </style>
      <span />
    </div>
  );
}
```

```tsx
<section className="relative isolate overflow-hidden bg-linear-to-br from-primary to-chart-3">
  <Grain strength={0.15} />
  <h1>Made by hand</h1>
</section>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `strength` | `0.08` | `0.12` | `0.2` |
| `animated` | `false` | `false` | `true` |
| `size` | `140px` | `180px` | `240px` |

- **Retro, print or brutalist designs:** higher strength and a larger `size` for coarse grain.
- **Clean, minimal designs:** keep it at `0.06`–`0.1` and still; people should feel it, not see it.
- **Over the whole page:** put it in a `fixed inset-0` wrapper instead, and keep strength low.

## Accessibility

- With reduced motion the grain stays still.
- Strong grain lowers text contrast. Keep it behind content and check contrast with it on.
