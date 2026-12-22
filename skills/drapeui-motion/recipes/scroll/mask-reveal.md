---
name: mask-reveal
title: Mask reveal
category: scroll
summary: An image or panel that opens out of a smaller rounded window as it scrolls into view, with pure CSS.
---

# Mask reveal

A large image or panel starts as a smaller, rounder window in the middle of its space and opens out to full size as it scrolls into view. Only `clip-path` changes, so nothing around it moves.

## Use it for

- One big image or product panel per page: a hero image below the fold, a feature screenshot, a full-bleed photo.
- Not for text and not for small images; the effect needs size to read.

## Build it

No JavaScript, so it works in server components. It uses CSS scroll-driven animations (`animation-timeline: view()`) and is fully open by the time the panel's middle reaches the middle of the screen. Without support it's simply shown.

<!-- source: components/motion/mask-reveal.tsx -->
```tsx
import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * An image or panel that opens out of a smaller, rounded window as it scrolls into view.
 * CSS scroll-driven animations do the work; where they aren't supported it is simply shown.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-mask-reveal {
  from { clip-path: inset(var(--mask-inset, 12%) round var(--mask-radius, 32px)); }
  to { clip-path: inset(0 round var(--radius, 12px)); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-mask-reveal {
      animation: drape-mask-reveal auto linear both;
      animation-timeline: view();
      animation-range: entry 10% cover 45%;
    }
  }
}
}
`;

interface MaskRevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** How far in from each edge the window starts, e.g. "12%". */
  inset?: string;
}

export function MaskReveal({ children, as: Tag = "div", className = "", inset }: MaskRevealProps) {
  return (
    <Tag
      className={`drape-mask-reveal overflow-hidden ${className}`}
      style={inset ? ({ "--mask-inset": inset } as CSSProperties) : undefined}
    >
      <style href="drapeui-mask-reveal" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `inset` | `6%` | `12%` | `18%` |
| Starting radius | `16px` | `32px` | `48px` |

- It's scroll-linked, so motion tokens don't apply.

## Accessibility

- With reduced motion, or without support, it's shown open.
- Give images a real `alt`; the clip doesn't change what's announced.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#mask-reveal).
