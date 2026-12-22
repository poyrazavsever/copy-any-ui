---
name: dot-glow
title: Dot glow
category: background
summary: A quiet dot grid where the dots near the pointer light up in colour and fade as it moves on.
---

# Dot glow

A faint grid of dots covers a section. Where the mouse is, the nearby dots light up in the theme colour, brightest in the middle, and as it moves on they fade back.

## Use it for

- A developer or product page section that should answer the pointer without a single shape moving.
- Not as the only interesting thing on a page: on phones it's just a quiet grid.

## Build it

A client component. Two dot layers made of one repeating `radial-gradient`: a faint one everywhere and a bright one, masked to a circle around the pointer with `mask-image`. Pointer moves only set two custom properties, so no element moves and nothing is laid out again. It only answers a mouse (`pointerType`), and the bright layer is shown on devices that can hover.

<!-- source: components/motion/dot-glow.tsx -->
```tsx
"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";

/**
 * A quiet grid of dots behind a section, where the dots near the pointer light up in the
 * theme colour and fade back as it moves on, like a torch over a pegboard. Two dot layers:
 * a faint one everywhere, and a bright one masked to a circle around the pointer. Mouse
 * only; on touch screens and with reduced motion only the faint grid shows.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-dot-glow { position: relative; isolation: isolate; }
.drape-dot-glow__layer { position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background-image: radial-gradient(circle, var(--dg-color) var(--dg-dot, 1.2px), transparent calc(var(--dg-dot, 1.2px) + 0.5px));
  background-size: var(--dg-cell, 22px) var(--dg-cell, 22px); }
.drape-dot-glow__layer[data-base] { --dg-color: color-mix(in oklab, var(--foreground, #000) 16%, transparent); }
.drape-dot-glow__layer[data-lit] {
  --dg-color: var(--dg-light, var(--primary, currentColor));
  --dg-dot: 1.8px;
  -webkit-mask-image: radial-gradient(var(--dg-radius, 160px) circle at var(--dg-x, -999px) var(--dg-y, -999px), #000, transparent);
  mask-image: radial-gradient(var(--dg-radius, 160px) circle at var(--dg-x, -999px) var(--dg-y, -999px), #000, transparent);
  opacity: 0; transition: opacity var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out);
}
@media (hover: hover) {
  .drape-dot-glow:hover > .drape-dot-glow__layer[data-lit] { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-dot-glow__layer[data-lit] { display: none; }
}
}
`;

interface DotGlowProps {
  children?: ReactNode;
  /** Colour of the lit dots. Defaults to the theme's primary. */
  color?: string;
  /** Distance between dots in px. */
  cell?: number;
  /** Radius of the lit circle in px. */
  radius?: number;
  className?: string;
}

export function DotGlow({ children, color, cell, radius, className = "" }: DotGlowProps) {
  const lit = useRef<HTMLDivElement>(null);
  const style = {
    ...(color ? { "--dg-light": color } : {}),
    ...(cell ? { "--dg-cell": `${cell}px` } : {}),
    ...(radius ? { "--dg-radius": `${radius}px` } : {}),
  } as CSSProperties;
  return (
    <div
      className={`drape-dot-glow ${className}`}
      style={style}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !lit.current) return;
        const box = e.currentTarget.getBoundingClientRect();
        lit.current.style.setProperty("--dg-x", `${e.clientX - box.left}px`);
        lit.current.style.setProperty("--dg-y", `${e.clientY - box.top}px`);
      }}
    >
      <style href="drapeui-dot-glow" precedence="drapeui">
        {css}
      </style>
      <div aria-hidden className="drape-dot-glow__layer" data-base="" />
      <div aria-hidden ref={lit} className="drape-dot-glow__layer" data-lit="" />
      {children}
    </div>
  );
}
```

```tsx
<DotGlow color="var(--primary)" cell={22} radius={160} className="rounded-3xl border">
  <h2>…</h2>
</DotGlow>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `radius` (px) | `120` | `160` | `220` |
| `cell` (px) | `28` | `22` | `18` |
| fade | 1.5 × `--dui-duration-slow` | `--dui-duration-slow` | `--dui-duration-base` |

## Accessibility

- It's decoration and never takes the pointer, so links and buttons over it work as usual.
- With reduced motion and on touch screens only the faint grid shows.
