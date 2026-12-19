---
name: stretch-button
title: Stretch button
category: button
summary: A button you can grab and pull: it stretches like rubber and snaps back with a wobble.
---

# Stretch button

Hold the button and drag: it stretches toward the pointer like rubber, then snaps back with a wobble when let go. A quick click is still a normal click. A toy, for one button people will play with.

## Use it for

- One hero or easter-egg button on a playful page.
- Not on forms or anywhere people need to press quickly and move on.

## Build it

Pointer down captures the pointer. Moving it computes the pull distance and runs it through a rubber curve (the further you pull, the less it gives), then sets a translate and a stretch scale along the pull. Release clears them, and a `cubic-bezier(0.3, 1.8, 0.5, 1)` transition overshoots to give the wobble. A pull longer than a few pixels cancels the click, so dragging never fires the action by accident.

<!-- source: components/motion/stretch-button.tsx -->
```tsx
"use client";

import { type ComponentProps, useRef } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button you can grab and pull: hold it and drag, and it stretches toward the pointer
 * like rubber, then snaps back with a wobble when let go. A quick click is a normal click.
 * Playful, for one hero button. Mouse and touch; the keyboard just presses it.
 */
const css = `
.drape-stretch { transform-origin: var(--ox, 50%) 50%; transform: translate(var(--sx, 0px), var(--sy, 0px)) scale(var(--kx, 1), var(--ky, 1));
  transition: transform calc(var(--dui-duration-slow, 320ms) * 1.8) cubic-bezier(0.3, 1.8, 0.5, 1); touch-action: none; }
.drape-stretch[data-pulling] { transition: none; cursor: grabbing; }
@media (prefers-reduced-motion: reduce) { .drape-stretch { transform: none !important; } }
`;

export function StretchButton({
  className = "",
  onClick,
  ...props
}: ComponentProps<typeof Button>) {
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const reset = (el: HTMLElement) => {
    for (const k of ["--sx", "--sy", "--kx", "--ky"]) el.style.removeProperty(k);
    el.removeAttribute("data-pulling");
  };
  return (
    <>
      <style href="drapeui-stretch" precedence="drapeui">
        {css}
      </style>
      <Button
        className={`drape-stretch ${className}`}
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const s = start.current;
          if (!s) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          if (!s.moved && Math.hypot(dx, dy) < 6) return;
          s.moved = true;
          const el = e.currentTarget;
          // Rubber: the further you pull, the less it gives.
          const pull = (d: number, max: number) => (max * d) / (Math.abs(d) + max * 2);
          const px = pull(dx, 60);
          const py = pull(dy, 24);
          el.setAttribute("data-pulling", "");
          el.style.setProperty("--ox", dx > 0 ? "0%" : "100%");
          el.style.setProperty("--sx", `${px * 0.35}px`);
          el.style.setProperty("--sy", `${py * 0.5}px`);
          el.style.setProperty("--kx", String(1 + Math.abs(px) / el.offsetWidth));
          el.style.setProperty("--ky", String(1 - Math.abs(px) / el.offsetWidth / 3));
        }}
        onPointerUp={(e) => {
          reset(e.currentTarget);
          // A pull isn't a click.
          if (start.current?.moved) e.currentTarget.setAttribute("data-pulled", "");
          start.current = null;
        }}
        onPointerCancel={(e) => {
          reset(e.currentTarget);
          start.current = null;
        }}
        onClick={(e) => {
          if (e.currentTarget.hasAttribute("data-pulled")) {
            e.currentTarget.removeAttribute("data-pulled");
            return;
          }
          onClick?.(e);
        }}
        {...props}
      />
    </>
  );
}
```

```tsx
<StretchButton size="lg" onClick={start}>Stretch me</StretchButton>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Spring back | `--dui-duration-slow` × 1.8 | same | same, more overshoot |

- `touch-action: none` is set so a pull on a phone doesn't scroll the page.

## Accessibility

- The keyboard presses it normally; the stretch is extra.
- With reduced motion it doesn't stretch.
