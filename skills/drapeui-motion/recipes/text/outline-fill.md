---
name: outline-fill
title: Outline fill
category: text
summary: A big outlined word, as in agency footers and menus, that fills with colour from the left on hover and focus.
---

# Outline fill

A big outlined word, the kind agency sites use for menus and footer links, that fills with solid colour from the left when the pointer rests on it or it gets keyboard focus, and runs back when the pointer leaves.

## Use it for

- Large display links: a footer, a full-screen menu, a project index.
- Not at small sizes, where an outline is hard to read.

## Build it

The outline is `-webkit-text-stroke` on transparent text. The fill is a copy of the word in `::after` (from `data-text`), revealed with `clip-path: inset()` so the text itself never moves. Hover lives in `@media (hover: hover)` and `:focus-visible` does the same. On touch screens the word is simply solid: an outline alone is too faint to read as a link there.

<!-- source: components/motion/outline-fill.tsx -->
```tsx
import type { ComponentProps } from "react";

/**
 * A big outlined word, the kind agency sites use for footer and menu links, that fills
 * with solid colour from the left when the pointer rests on it or it gets keyboard focus,
 * and runs back when the pointer leaves. On touch screens it's simply solid. The fill is a copy of the word revealed with
 * `clip-path`, so the text never moves. Pure CSS.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-outline { position: relative; display: inline-block; color: transparent; text-decoration: none;
  -webkit-text-stroke: var(--outline-width, 1.5px) var(--outline-color, var(--foreground)); }
.drape-outline::after { content: attr(data-text); position: absolute; inset: 0; color: var(--outline-fill, var(--primary));
  -webkit-text-stroke: 0; clip-path: inset(0 100% 0 0);
  transition: clip-path calc(var(--dui-duration-slow, 320ms) * 1.4) var(--dui-ease-in-out, ease-in-out); }
@media (hover: hover) { .drape-outline:hover::after { clip-path: inset(0 0 0 0); } }
.drape-outline:focus-visible::after { clip-path: inset(0 0 0 0); }
.drape-outline:focus-visible { outline: 2px solid var(--ring); outline-offset: 6px; border-radius: 4px; }
@media (hover: none) { .drape-outline { -webkit-text-stroke: 0; color: var(--foreground); } .drape-outline::after { display: none; } }
@media (prefers-reduced-motion: reduce) { .drape-outline::after { transition: clip-path 1ms; } }
}
`;

export function OutlineFill({ children, ...props }: ComponentProps<"a"> & { children: string }) {
  return (
    <a {...props} data-text={children} className={`drape-outline ${props.className ?? ""}`}>
      <style href="drapeui-outline-fill" precedence="drapeui">
        {css}
      </style>
      {children}
    </a>
  );
}
```

```tsx
<OutlineFill href="/work">Work</OutlineFill>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Fill | `--dui-duration-slow` × 1.4 | same | same |
| `--outline-width` | `1px` | `1.5px` | `2px` |

- Pure CSS. `children` must be a plain string, because the fill copy is read from `data-text`.

## Accessibility

- It's a real link with a visible focus ring.
- With reduced motion the fill appears at once.
