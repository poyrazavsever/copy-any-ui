---
name: side-in
title: In from the sides
category: scroll
summary: Pictures and objects that slide in from the left or right edge and straighten as they land.
---

# In from the sides

A picture, a card or a shape starts off to one side, a little turned, and slides in to its place as it scrolls into view, straightening as it lands. Alternating sides down a page gives a feature list a rhythm.

## Use it for

- Feature rows that alternate picture and text, decorative shapes, stickers.
- Not for whole sections of text, and not more than two or three on one screen.

## Build it

No JavaScript, so it works in server components. A CSS scroll-driven animation (`animation-timeline: view()`) on `transform` and `opacity`, finished when the piece is 40% of the way into view.

It starts outside its own box, so give a parent `overflow-x: clip`, or the page grows a sideways scrollbar. Not `overflow: hidden`: that makes a scroll container, the animation follows it instead of the page, and it never plays.

<!-- source: components/motion/side-in.tsx -->
```tsx
import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * Something that slides in from the left or right edge as it scrolls into view, with a
 * slight turn that settles as it lands. Scroll-linked, CSS only: without support, or with
 * reduced motion, it simply sits in place.
 *
 * It starts outside its box, so give a parent `overflow-x: clip` or the page grows a
 * sideways scrollbar. Not `overflow: hidden`: that makes a scroll container, and the
 * animation would follow it instead of the page and never play.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-side-in {
  from {
    opacity: 0;
    transform: translateX(calc(var(--side-dir) * var(--side-distance, 40vw)))
      rotate(calc(var(--side-dir) * var(--side-turn, 8deg)));
  }
  to { opacity: 1; transform: none; }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-side-in {
      animation: drape-side-in auto linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 40%;
    }
  }
}
}
`;

interface SideInProps {
  children: ReactNode;
  /** The edge it comes in from. */
  from?: "left" | "right";
  /** How far out it starts, e.g. "40vw" or "240px". */
  distance?: string;
  /** How much it's turned as it starts, e.g. "8deg". "0deg" for a straight slide. */
  turn?: string;
  as?: ElementType;
  className?: string;
}

export function SideIn({
  children,
  from = "left",
  distance,
  turn,
  as: Tag = "div",
  className = "",
}: SideInProps) {
  const style = {
    "--side-dir": from === "left" ? -1 : 1,
    ...(distance ? { "--side-distance": distance } : {}),
    ...(turn ? { "--side-turn": turn } : {}),
  } as CSSProperties;
  return (
    <Tag className={`drape-side-in ${className}`} style={style}>
      <style href="drapeui-side-in" precedence="drapeui">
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
| `distance` | `12vw` | `30vw` | `40vw` |
| `turn` | `0deg` | `6deg` | `12deg` |

- Text beside a picture reads best coming in straight (`turn="0deg"`) and from a shorter distance.
- It's scroll-linked, so motion tokens don't apply.

## Accessibility

- With reduced motion, or without support, everything sits in place.
- Reading order stays the DOM order, whichever side things come from.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#side-in).
