---
name: cursor-follower
title: Cursor follower
category: cursor
summary: A soft ring that trails the pointer, grows over what you can click, and can say "View"; the real cursor stays.
---

# Cursor follower

A soft ring follows the pointer around an area, a beat behind it, and grows over links and buttons. Over an element with `data-cursor-label="View"` it becomes a filled pill with that word in it, so the cursor says what a click will do.

## Use it for

- A portfolio, a studio site, a gallery: places where the pointer is part of the feel.
- **Labels** ("View", "Play", "Drag") over big pictures where the action isn't obvious, as long as the link itself also says it.
- Not in apps and dashboards, where people point at small things quickly.

## Build it

A client component around an area. The ring is one fixed element moved with `transform`, eased toward the pointer each frame (`follow`, 0–1 per frame), and the animation loop stops once it has caught up. In the lab it was about 45px behind 50ms after a quick move and exactly on the pointer by 400ms, with 0 slow frames under a 4× slower CPU.

Three rules make it safe:

- **The system cursor stays.** The ring is an extra. Hiding the real cursor and pointing with something that lags is the [anti-pattern](../../../../guides/cursor.md#a-dot-that-replaces-the-cursor).
- **Mouse only.** It checks `(hover: hover) and (pointer: fine)` and the pointer type, so on phones it never appears, even after a tap.
- **It never takes the pointer** (`pointer-events: none`), so clicks land on the link under it.

<!-- source: components/motion/cursor-follower.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A soft ring that follows the pointer around an area, a beat behind it, and grows over
 * anything you can click. Over an element with `data-cursor-label="View"` it becomes a
 * pill with that word in it. The system cursor stays: the ring is an extra, never a
 * replacement, so pointing is as precise as ever. Mouse only; on touch screens it never
 * appears, and with reduced motion the ring sits exactly on the pointer, without the trail.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-cursor { position: fixed; left: 0; top: 0; z-index: 70; pointer-events: none;
  display: grid; place-items: center; width: var(--cursor-size, 28px); height: var(--cursor-size, 28px);
  margin: calc(var(--cursor-size, 28px) / -2) 0 0 calc(var(--cursor-size, 28px) / -2);
  border-radius: 999px; border: 1.5px solid var(--cursor-color, var(--foreground, #000));
  color: var(--primary-foreground, #fff); font: 500 12px/1 var(--font-sans, system-ui); white-space: nowrap;
  opacity: 0; transition: opacity var(--dui-duration-base, 200ms) linear,
    width var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), height var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    margin var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), background-color var(--dui-duration-base, 200ms) linear,
    border-color var(--dui-duration-base, 200ms) linear; }
.drape-cursor[data-on] { opacity: 1; }
.drape-cursor[data-state="link"] { --cursor-size: 52px; background: color-mix(in oklab, var(--cursor-color, var(--foreground, #000)) 8%, transparent); }
.drape-cursor[data-state="label"] { --cursor-size: 76px; background: var(--cursor-color, var(--foreground, #000)); border-color: transparent; }
.drape-cursor > span { opacity: 0; transition: opacity var(--dui-duration-fast, 120ms) linear; }
.drape-cursor[data-state="label"] > span { opacity: 1; }
@media not ((hover: hover) and (pointer: fine)) { .drape-cursor { display: none; } }
}
`;

interface CursorFollowerProps {
  children: ReactNode;
  /** How closely the ring keeps up, 0–1 per frame. Lower trails further behind. */
  follow?: number;
  color?: string;
  className?: string;
}

export function CursorFollower({
  children,
  follow = 0.22,
  color,
  className = "",
}: CursorFollowerProps) {
  const area = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = area.current;
    const r = ring.current;
    if (!el || !r) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;
    let placed = false;

    const draw = () => {
      at.x += (target.x - at.x) * follow;
      at.y += (target.y - at.y) * follow;
      r.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      // Stop once it has caught up; a moving pointer starts it again.
      frame = Math.hypot(target.x - at.x, target.y - at.y) > 0.3 ? requestAnimationFrame(draw) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!placed || still) {
        at.x = target.x;
        at.y = target.y;
        placed = true;
        r.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      } else if (!frame) frame = requestAnimationFrame(draw);
      r.dataset.on = "";
      const hit = (e.target as Element).closest<HTMLElement>(
        "a, button, [role=button], [data-cursor-label]",
      );
      const text = hit?.dataset.cursorLabel;
      r.dataset.state = text ? "label" : hit ? "link" : "";
      if (text && label.current) label.current.textContent = text;
    };
    const leave = () => {
      delete r.dataset.on;
      placed = false;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [follow]);

  return (
    <div ref={area} className={className}>
      <style href="drapeui-cursor-follower" precedence="drapeui">
        {css}
      </style>
      {children}
      <div
        ref={ring}
        aria-hidden
        className="drape-cursor"
        style={color ? ({ "--cursor-color": color } as React.CSSProperties) : undefined}
      >
        <span ref={label} />
      </div>
    </div>
  );
}
```

```tsx
<CursorFollower>
  <a href="/work/atlas" data-cursor-label="View">…</a>
</CursorFollower>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `follow` | `0.14` | `0.22` | `0.32` |
| `--cursor-size` | `24px` | `28px` | `32px` |
| grow over links | `44px` | `52px` | `60px` |

## Accessibility

- Decoration only: `aria-hidden`, no pointer events, the real cursor unchanged.
- With reduced motion the ring sits exactly on the pointer, with no trail.
- A label is a hint, never the only place the action is named.
