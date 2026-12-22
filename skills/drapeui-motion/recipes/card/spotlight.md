---
name: spotlight
title: Spotlight
category: card
summary: A soft light that follows the pointer inside a card, with a brighter edge where the pointer is closest.
---

# Spotlight

A gentle glow follows the pointer inside the card, and the card's border lights up where the pointer is closest. When the pointer leaves, the light fades out. In a grid, each card has its own light, so the effect sweeps across the grid as the pointer moves.

## Use it for

- A grid of feature cards, integrations or pricing tiers.
- Dark landing pages, where a soft light reads as depth.
- Not for cards full of text or form fields, and not on light themes where the light can't be seen; there, try [Lift](lift.md).

## Build it

It renders the project's `Card` and takes the same props, so it drops in where a `Card` was. The light and the edge are two pseudo-elements. Only their opacity animates; the position follows the pointer through CSS variables. Mouse only.

<!-- source: components/motion/spotlight.tsx -->
```tsx
"use client";

import type { ComponentProps, CSSProperties, PointerEvent } from "react";
import { Card } from "@/components/ui/card";

/**
 * A card with a soft light that follows the pointer inside it, and a brighter edge where
 * the pointer is closest. Each card in a grid keeps its own light.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-spotlight {
  position: relative;
  isolation: isolate;
}
.drape-spotlight::before,
.drape-spotlight::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  transition: opacity var(--dui-duration-slow, 420ms) var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
}
/* The fill sits under the content but over the card's background. */
.drape-spotlight::before {
  z-index: -1;
  background: radial-gradient(
    var(--spot-radius, 200px) circle at var(--spot-x, 50%) var(--spot-y, 50%),
    color-mix(in oklab, var(--spot-color, var(--primary)) var(--spot-strength, 14%), transparent),
    transparent 70%
  );
}
/* The edge: the same light, masked down to a 1px ring. */
.drape-spotlight::after {
  padding: 1px;
  background: radial-gradient(
    calc(var(--spot-radius, 200px) * 0.6) circle at var(--spot-x, 50%) var(--spot-y, 50%),
    var(--spot-color, var(--primary)),
    transparent 70%
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.drape-spotlight[data-active]::before,
.drape-spotlight[data-active]::after {
  opacity: 1;
}
}
`;

interface SpotlightProps extends ComponentProps<typeof Card> {
  /** Radius of the light in px. */
  radius?: number;
  /** Any CSS colour. Defaults to the theme's primary. */
  color?: string;
  /** How much colour the fill adds, from 0 to 100 (percent). */
  strength?: number;
}

export function Spotlight({
  radius = 200,
  color,
  strength = 14,
  className = "",
  style,
  ...props
}: SpotlightProps) {
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    if (event.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    el.dataset.active = "";
    el.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
  };
  const leave = (event: PointerEvent<HTMLDivElement>) => {
    delete event.currentTarget.dataset.active;
  };

  return (
    <>
      <style href="drapeui-spotlight" precedence="drapeui">
        {css}
      </style>
      <Card
        {...props}
        onPointerMove={move}
        onPointerLeave={leave}
        className={`drape-spotlight ${className}`}
        style={
          {
            ...style,
            "--spot-radius": `${radius}px`,
            "--spot-strength": `${strength}%`,
            ...(color ? { "--spot-color": color } : {}),
          } as CSSProperties
        }
      />
    </>
  );
}
```

```tsx
<div className="grid grid-cols-3 gap-4">
  {features.map((f) => (
    <Spotlight key={f.title}>
      <CardHeader>
        <CardTitle>{f.title}</CardTitle>
        <CardDescription>{f.text}</CardDescription>
      </CardHeader>
    </Spotlight>
  ))}
</div>
```

If the project's card has no `--primary` variable, pass `color`.

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `radius` (px) | `260` | `200` | `160` |
| `strength` (%) | `8` | `14` | `20` |
| `color` | `var(--muted-foreground)` | `var(--primary)` | `var(--primary)` |

- **Timing:** the fade in and out uses `--dui-duration-slow` and `--dui-ease-out`. Calm designs can stop here; this is one of the quietest recipes.
- **Dark designs:** use white or the brand colour and a higher `strength`. **Light designs:** keep `strength` low and rely on the edge.
- **Small cards:** lower `radius` so the light stays a spot, not a wash.

## Accessibility

- With reduced motion the light stays off.
- It is decoration only: it does not change text contrast enough to matter, and it adds nothing a keyboard user misses. Keep the card's normal focus style.
