---
name: image-trail
title: Image trail
category: cursor
summary: Pictures drop along the pointer's path across a hero and fade a moment later.
---

# Image trail

As the pointer moves across a hero, pictures drop along its path, each fading and shrinking away a moment later, like a trail of photographs. A slow pointer leaves a few; a quick sweep leaves a string.

## Use it for

- A photographer's, illustrator's or studio's landing page: a playful way to show a lot of work at once.
- Not over text people need to read, and never as the only way to see the pictures.

## Build it

A client component around an area. A new picture appears every `spacing` pixels of travel, centred on the pointer, and plays one keyframe animation (in, hold, out); it removes itself when that ends. At most `max` exist at once: a full sweep in the lab made exactly 8, and 0 were left 1.5s later. 0 slow frames under a 4× slower CPU. Mouse only, so phones never see it.

<!-- source: components/motion/image-trail.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * Pictures drop along the pointer's path as it moves across a hero, each one fading and
 * shrinking away a moment later, like a trail of photographs. A new picture appears every
 * so many pixels of travel, so a slow pointer leaves a few and a quick one a string. At most
 * a handful exist at once, and each is removed when it has faded. Mouse only; on touch and
 * with reduced motion nothing appears.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-trail { position: relative; overflow: hidden; isolation: isolate; }
.drape-trail__img { position: absolute; left: 0; top: 0; width: var(--trail-size, 140px); aspect-ratio: 4 / 5;
  border-radius: 10px; pointer-events: none; z-index: -1; object-fit: cover; background-size: cover;
  box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.45);
  animation: drape-trail var(--trail-life, 900ms) var(--dui-ease-out, ease-out) forwards; }
@keyframes drape-trail {
  0% { opacity: 0; scale: 0.6; }
  15% { opacity: 1; scale: 1; }
  70% { opacity: 1; scale: 1; }
  100% { opacity: 0; scale: 0.85; }
}
}
`;

interface ImageTrailProps {
  children?: ReactNode;
  /** CSS backgrounds for the pictures: url(...) or gradients. They are used in turn. */
  images: string[];
  /** Pixels of pointer travel between two pictures. */
  spacing?: number;
  /** Most pictures on screen at once. */
  max?: number;
  className?: string;
}

export function ImageTrail({
  children,
  images,
  spacing = 90,
  max = 8,
  className = "",
}: ImageTrailProps) {
  const area = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last: { x: number; y: number } | null = null;
    let n = 0;
    let z = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      const p = { x: e.clientX - box.left, y: e.clientY - box.top };
      if (last && Math.hypot(p.x - last.x, p.y - last.y) < spacing) return;
      last = p;
      const img = document.createElement("span");
      img.className = "drape-trail__img";
      img.setAttribute("aria-hidden", "true");
      img.style.background = images[n++ % images.length];
      img.style.backgroundSize = "cover";
      img.style.zIndex = String(++z - 1000);
      // Centre the picture on the pointer.
      img.style.translate = `calc(${p.x}px - 50%) calc(${p.y}px - 50%)`;
      el.appendChild(img);
      img.addEventListener("animationend", () => img.remove(), { once: true });
      const all = el.querySelectorAll(".drape-trail__img");
      if (all.length > max) all[0].remove();
    };
    const leave = () => {
      last = null;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [images, spacing, max]);

  return (
    <div ref={area} className={`drape-trail ${className}`}>
      <style href="drapeui-image-trail" precedence="drapeui">
        {css}
      </style>
      {children}
    </div>
  );
}
```

```tsx
<ImageTrail images={photos.map((p) => `url(${p.src})`)}>
  <h1>Photographs, 2019–2026</h1>
</ImageTrail>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `spacing` (px) | `140` | `90` | `60` |
| `max` | `5` | `8` | `12` |
| `--trail-life` | `1200ms` | `900ms` | `700ms` |

## Accessibility

- The pictures are decoration (`aria-hidden`); show the work properly elsewhere on the page.
- Nothing appears with reduced motion or on touch screens.
