---
name: reveal-lens
title: Reveal lens
category: cursor
summary: A circle around the pointer shows a second layer underneath, with a button that shows all of it.
---

# Reveal lens

A circle around the pointer shows what's under the surface: the finished design under its wireframe, the colour photo under the black-and-white one, the map under the sketch. A button shows the whole second layer at once.

## Use it for

- Before and after, sketch and final, plain and annotated: two versions of the same picture.
- Not to hide information people need; the lens is a way to explore, the button is the way to see.

## Build it

A client component. Both layers are always in the page; the bottom one is masked to a circle (`mask-image: radial-gradient(...)`) whose centre follows the pointer and whose radius, a registered custom property, grows when the pointer enters. Only a mask moves. Mouse only: on a phone the radius stayed 0 after a tap, and the button is how touch and keyboard users see the second layer.

<!-- source: components/motion/reveal-lens.tsx -->
```tsx
"use client";

import { type ReactNode, useRef } from "react";

/**
 * A circle around the pointer shows a second layer under the first, like a torch over a
 * drawing or a lens over a photo: the black-and-white picture turns colour where you look,
 * the finished design shows through its wireframe. Both layers are always in the page; only
 * a mask moves. Mouse only: on touch screens and with reduced motion the top layer simply
 * shows, and a keyboard user can press the button to see the whole second layer.
 */
const css = `
@property --lens-r { syntax: "<length>"; inherits: true; initial-value: 0px; }
@layer theme, base, components, utilities;
@layer components {
.drape-lens { position: relative; isolation: isolate; overflow: hidden; }
.drape-lens__under {
  position: absolute; inset: 0;
  -webkit-mask-image: radial-gradient(circle var(--lens-r, 0px) at var(--lens-x, 50%) var(--lens-y, 50%), #000 92%, transparent);
  mask-image: radial-gradient(circle var(--lens-r, 0px) at var(--lens-x, 50%) var(--lens-y, 50%), #000 92%, transparent);
  transition: --lens-r var(--dui-duration-slow, 300ms) var(--dui-ease-out, ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .drape-lens:hover { --lens-r: var(--lens-size, 90px); }
}
.drape-lens[data-whole] { --lens-r: 200vmax; }
@media (prefers-reduced-motion: reduce) {
  .drape-lens__under { transition: none; }
}
}
`;

interface RevealLensProps {
  /** What shows normally. */
  top: ReactNode;
  /** What the lens shows. */
  under: ReactNode;
  /** Lens radius in px. */
  size?: number;
  /** Label of the button that shows the whole second layer. */
  label?: string;
  className?: string;
}

export function RevealLens({
  top,
  under,
  size,
  label = "Show all",
  className = "",
}: RevealLensProps) {
  const el = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={el}
      className={`drape-lens ${className}`}
      style={size ? ({ "--lens-size": `${size}px` } as React.CSSProperties) : undefined}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !el.current) return;
        const box = el.current.getBoundingClientRect();
        el.current.style.setProperty("--lens-x", `${e.clientX - box.left}px`);
        el.current.style.setProperty("--lens-y", `${e.clientY - box.top}px`);
      }}
    >
      <style href="drapeui-reveal-lens" precedence="drapeui">
        {css}
      </style>
      {top}
      <div className="drape-lens__under" aria-hidden>
        {under}
      </div>
      <button
        type="button"
        aria-pressed={false}
        onClick={(e) => {
          const root = el.current;
          if (!root) return;
          const on = root.toggleAttribute("data-whole");
          e.currentTarget.setAttribute("aria-pressed", String(on));
        }}
        className="absolute right-3 bottom-3 z-10 rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium shadow"
      >
        {label}
      </button>
    </div>
  );
}
```

```tsx
<RevealLens top={<Wireframe />} under={<Design />} size={110} label="Show the design" />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `size` (px) | `140` | `110` | `80` |
| edge | soft (80%) | `92%` | hard (`100%`) |

## Accessibility

- The bottom layer is `aria-hidden`; describe both versions in text if they carry meaning.
- The button is a real toggle (`aria-pressed`) for keyboard and touch.
- With reduced motion the lens appears at full size without growing.
