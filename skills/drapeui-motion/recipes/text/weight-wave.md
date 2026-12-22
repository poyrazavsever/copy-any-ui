---
name: weight-wave
title: Weight wave
category: text
summary: A variable-font headline whose letters swell heavier toward the pointer and fall off smoothly to either side.
---

# Weight wave

Move the pointer along a display word and the letters nearest it turn heavier, falling off smoothly to either side, like a wave following the cursor. It shows off a variable font.

## Use it for

- One display word on a type-led page or a font showcase.
- Not for anything people read at body size.

## Build it

Each letter's weight is set from its distance to the pointer, with a smooth falloff. The catch is that heavier letters are wider, so a naive version makes the word stretch and push the line as the pointer moves. Each letter instead keeps the width of its heaviest weight from the start: a hidden heavy copy holds the space and the visible letter sits centred on it. The word never changes width. Mouse only; touch and the keyboard see the plain word.

<!-- source: components/motion/weight-wave.tsx -->
```tsx
"use client";

import { type ElementType, useRef } from "react";

/**
 * A display headline whose letters swell toward the pointer: the letters nearest it turn
 * heavier, falling off smoothly to either side, like a wave following the cursor. Needs a
 * variable font. Each letter keeps the width of its heaviest weight from the start, so the
 * line never shifts as weights change. Decoration on a pointer: screen readers get the
 * plain text, and nothing happens on touch or with reduced motion.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-wave { display: inline-block; white-space: nowrap; }
.drape-wave-l { display: inline-grid; justify-items: center; }
.drape-wave-l > * { grid-area: 1 / 1; }
.drape-wave-l > [data-reserve] { visibility: hidden; font-weight: var(--wave-max, 900); }
.drape-wave-l > [data-face] { font-weight: var(--w, var(--wave-min, 300)); transition: font-weight var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) { .drape-wave-l > [data-face] { font-weight: var(--wave-min, 300) !important; } }
}
`;

export function WeightWave({
  text,
  as: Tag = "span",
  min = 300,
  max = 900,
  radius = 3,
  className = "",
}: {
  text: string;
  as?: ElementType;
  min?: number;
  max?: number;
  /** How far the swell reaches, in letters to each side. */
  radius?: number;
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const set = (x: number | null) => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = el.querySelectorAll<HTMLElement>(".drape-wave-l");
    const w = letters[0]?.offsetWidth || 1;
    for (const l of letters) {
      if (x === null) {
        l.style.removeProperty("--w");
        continue;
      }
      const r = l.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - x) / (w * radius);
      const k = Math.max(0, 1 - d);
      l.style.setProperty("--w", String(Math.round(min + (max - min) * k * k * (3 - 2 * k))));
    }
  };
  return (
    <Tag
      ref={root}
      className={`drape-wave ${className}`}
      style={{ "--wave-min": min, "--wave-max": max } as React.CSSProperties}
      onPointerMove={(e: React.PointerEvent) => e.pointerType === "mouse" && set(e.clientX)}
      onPointerLeave={() => set(null)}
    >
      <style href="drapeui-weight-wave" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed string
        <span key={i} aria-hidden className="drape-wave-l">
          <span data-reserve>{c === " " ? "\u00a0" : c}</span>
          <span data-face>{c === " " ? "\u00a0" : c}</span>
        </span>
      ))}
    </Tag>
  );
}
```

```tsx
<WeightWave text="Variable" min={300} max={900} className="text-8xl" />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `radius` (letters) | `4` | `3` | `2` |
| Weight change | `--dui-duration-base` | same | same |

- Needs a variable font with a weight axis. Reserving the heavy width spaces the letters a little at rest; tighten `letter-spacing` to taste.

## Accessibility

- Screen readers get the word from a visually hidden copy.
- With reduced motion nothing changes.
