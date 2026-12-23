---
name: magnetic
title: Magnetic
category: button
summary: A button that leans toward the cursor as it comes near and springs back when it leaves.
---

# Magnetic

When the pointer comes close, the button drifts a little toward it, as if pulled. When the pointer leaves, it springs back to rest.

## Use it for

- The single main call to action on a page: "Get started", "Join", a floating action button.
- Icon buttons in a hero or footer.
- Not for buttons in forms, tables or toolbars, where a moving target slows people down.

## Build it

A wrapper, so it works with the project's own `Button`. Mouse only: touch and pen are left alone.

<!-- source: components/motion/magnetic.tsx -->
```tsx
"use client";

import { type PointerEvent, type ReactNode, useRef } from "react";

/**
 * Pulls its child toward the pointer when the pointer comes near, and lets it spring back
 * when the pointer leaves. Wrap a button or an icon link with it.
 */
interface MagneticProps {
  children: ReactNode;
  /** How far the child follows the pointer, from 0 to 1. */
  strength?: number;
  /** How close, in px around the child, the pointer starts pulling. */
  reach?: number;
}

export function Magnetic({ children, strength = 0.3, reach = 24 }: MagneticProps) {
  const inner = useRef<HTMLSpanElement>(null);

  const move = (event: PointerEvent<HTMLSpanElement>) => {
    const el = inner.current;
    if (!el || event.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = event.clientY - (box.top + box.height / 2);
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
  };
  const leave = () => {
    if (inner.current) inner.current.style.transform = "";
  };

  return (
    // The outer span widens the area that reacts, without moving the layout.
    <span
      onPointerMove={move}
      onPointerLeave={leave}
      className="inline-block"
      style={{ padding: reach, margin: -reach }}
    >
      <span
        ref={inner}
        className="inline-block"
        style={{
          transition:
            "transform var(--cui-duration-slow, 420ms) var(--cui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1))",
        }}
      >
        {children}
      </span>
    </span>
  );
}
```

```tsx
<Magnetic>
  <Button size="lg">Get started <ArrowRight /></Button>
</Magnetic>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `strength` | `0.15` | `0.3` | `0.45` |
| `reach` (px) | `16` | `24` | `40` |

- **Timing:** the return uses `--cui-ease-spring`, so springy designs wobble back and calm ones glide.
- **Brutalist or graphic designs:** pair it with a hard offset shadow that stays put while the button moves, which reads as lifting off the page.

## Accessibility

- With reduced motion the button stays still.
- It only moves visually: the hit area and the layout don't change.
