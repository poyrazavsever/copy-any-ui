---
name: tilt
title: Tilt
category: card
summary: A card that tilts in 3D toward the pointer, with a soft glare, and eases back to flat when it leaves.
---

# Tilt

As the pointer moves over the card, the card leans toward it by a few degrees, as if pressed at that spot. A faint highlight follows the pointer across the surface. When the pointer leaves, the card settles back to flat.

## Use it for

- One showcase card: a pricing plan, a product shot, a member card, a game or album cover.
- A small set of large, image-led cards on a landing page.
- Not for dense grids, lists of cards with forms or many buttons inside, or anything people read at length. A moving surface is hard to read and to click.

## Build it

A wrapper, so it works with the project's own `Card`. The outer box takes the pointer and never moves; only the inner layer rotates. Mouse only: touch and pen get the plain card.

<!-- source: components/motion/tilt.tsx -->
```tsx
"use client";

import { type CSSProperties, type PointerEvent, type ReactNode, useRef } from "react";

/**
 * Tilts its child in 3D toward the pointer, with a soft glare that follows it, and eases
 * back to flat when the pointer leaves. Wrap a card with it.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-tilt {
  position: relative;
  transition: transform var(--dui-duration-slow, 420ms)
    var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1));
}
.drape-tilt[data-active] {
  transition-duration: var(--dui-duration-fast, 120ms);
  transition-timing-function: var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
}
.drape-tilt-glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    circle at var(--tilt-x, 50%) var(--tilt-y, 50%),
    rgb(255 255 255 / var(--tilt-glare, 0.25)),
    transparent 60%
  );
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
}
.drape-tilt[data-active] .drape-tilt-glare {
  opacity: 1;
}
}
`;

interface TiltProps {
  children: ReactNode;
  /** Applied to the tilting layer. Match the card's corner radius so the glare fits. */
  className?: string;
  /** Largest tilt in degrees, reached at the edges. */
  max?: number;
  /** Strength of the glare, from 0 (none) to 1. */
  glare?: number;
  /** Scale while the pointer is over it. */
  scale?: number;
  /** Distance to the viewer in px. Smaller is more dramatic. */
  perspective?: number;
}

export function Tilt({
  children,
  className = "rounded-xl",
  max = 8,
  glare = 0.25,
  scale = 1.02,
  perspective = 800,
}: TiltProps) {
  const inner = useRef<HTMLDivElement>(null);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const el = inner.current;
    if (!el || event.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Measure the outer box, which never rotates, so the numbers stay steady.
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    const y = Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1);
    el.dataset.active = "";
    el.style.transform = `rotateX(${(0.5 - y) * 2 * max}deg) rotateY(${(x - 0.5) * 2 * max}deg) scale(${scale})`;
    el.style.setProperty("--tilt-x", `${x * 100}%`);
    el.style.setProperty("--tilt-y", `${y * 100}%`);
  };
  const leave = () => {
    const el = inner.current;
    if (!el) return;
    delete el.dataset.active;
    el.style.transform = "";
  };

  return (
    <div onPointerMove={move} onPointerLeave={leave} style={{ perspective }}>
      <style href="drapeui-tilt" precedence="drapeui">
        {css}
      </style>
      <div
        ref={inner}
        className={`drape-tilt ${className}`}
        style={{ "--tilt-glare": glare } as CSSProperties}
      >
        {children}
        <div aria-hidden className="drape-tilt-glare" />
      </div>
    </div>
  );
}
```

```tsx
<Tilt>
  <Card className="w-72">…</Card>
</Tilt>
```

Give `className` the same corner radius as the card (`rounded-xl` by default), so the glare doesn't spill past the corners.

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `max` (deg) | `4` | `8` | `12` |
| `glare` | `0.12` | `0.25` | `0.35` |
| `scale` | `1` | `1.02` | `1.04` |
| `perspective` (px) | `1200` | `800` | `600` |

- **Timing:** following the pointer uses `--dui-duration-fast` and `--dui-ease-out`; the return uses `--dui-duration-slow` and `--dui-ease-spring`, so springy designs wobble back and calm ones glide.
- **Dark or glassy designs:** raise `glare`; it is white, so it shows best on dark or saturated cards. On a white card keep it low or set it to `0`.
- **Flat or brutalist designs:** set `scale` to `1` and keep `max` small, so the card leans without looking soft.

## Accessibility

- With reduced motion the card stays flat and no glare appears.
- Only the inner layer moves. The hit area stays put, so links and buttons inside stay where people expect them.
