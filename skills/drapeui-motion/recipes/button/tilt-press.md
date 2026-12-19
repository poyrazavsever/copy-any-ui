---
name: tilt-press
title: Tilt press
category: button
summary: A button that tips toward the spot where it's pressed, like a key on a hinge, and springs back flat.
---

# Tilt press

The button tips down where it's pressed: press the left end and the left end sinks, press a corner and that corner sinks. It springs back flat when let go. It gives a plain button the weight of a physical key.

## Use it for

- A main call to action that should feel solid and physical.
- Wide buttons, where the tilt is easy to see. On a small icon button it's too subtle to notice.
- Not on buttons inside dense toolbars or tables; there a plain [press](press.md) is enough.

## Build it

Pointer down reads where on the button it landed and sets `--rx` and `--ry` (degrees, up to `strength`) plus a slight `--ts` scale; release clears them. The CSS turns that into `perspective() rotateX() rotateY() scale()` with the spring curve, so only `transform` changes and nothing around it moves. A keyboard press (Space or Enter) has no point, so it sinks the whole button evenly.

<!-- source: components/motion/tilt-press.tsx -->
```tsx
"use client";

import { type ComponentProps, useRef } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button that tips toward the spot where it's pressed, as if it were a real key on a
 * hinge: press the left end and the left end goes down. It springs back flat on release.
 * Only `transform` changes. A keyboard press sinks it evenly.
 */
const css = `
.drape-tilt { transform: perspective(var(--tilt-depth, 500px)) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) scale(var(--ts, 1));
  transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)); }
.drape-tilt[data-down] { transition-duration: 80ms; transition-timing-function: ease-out; }
@media (prefers-reduced-motion: reduce) {
  .drape-tilt { transform: none !important; transition: none; }
  .drape-tilt[data-down] { filter: brightness(0.92); }
}
`;

export function TiltPress({
  strength = 10,
  className = "",
  onPointerDown,
  onKeyDown,
  ...props
}: ComponentProps<typeof Button> & {
  /** Most it tips, in degrees. */
  strength?: number;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const set = (rx: number, ry: number, s: number) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
    el.style.setProperty("--ts", String(s));
    el.toggleAttribute("data-down", s !== 1);
  };
  const release = () => set(0, 0, 1);
  return (
    <>
      <style href="drapeui-tilt-press" precedence="drapeui">
        {css}
      </style>
      <Button
        ref={ref}
        className={`drape-tilt ${className}`}
        onPointerDown={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - b.left) / b.width - 0.5;
          const y = (e.clientY - b.top) / b.height - 0.5;
          set(y * strength * 2, -x * strength * 2, 0.97);
          onPointerDown?.(e);
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") set(0, 0, 0.96);
          onKeyDown?.(e);
        }}
        onKeyUp={release}
        onBlur={release}
        {...props}
      />
    </>
  );
}
```

```tsx
<TiltPress size="lg" onClick={start}>Start building</TiltPress>
<TiltPress variant="outline" strength={6}>Or this one</TiltPress>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `strength` | `6` | `10` | `12` |
| `--tilt-depth` | `700px` | `500px` | `400px` |

- Keep `strength` small. Past about 12 degrees the text turns hard to read mid-press.

## Accessibility

- Mouse, touch and keyboard all get feedback; the keyboard version sinks evenly.
- With reduced motion the button only darkens slightly, with no tilt.
