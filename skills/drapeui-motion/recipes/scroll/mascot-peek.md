---
name: mascot-peek
title: Mascot peek
category: scroll
summary: A mascot or object that peeks into a section from its edge as the section arrives, then ducks back out.
---

# Mascot peek

A character tucked below or beside a section rises into view as the section scrolls in, tipping upright, and ducks back out as the section leaves. It's a small moment of personality that never gets in the way of the content.

## Use it for

- Playful brands with a mascot, a sticker or an illustrated object: an empty state, a signup section, a footer.
- Not on every section; once or twice a page keeps it a surprise.

## Build it

No JavaScript. The section is the view timeline; the mascot is positioned on its edge and animated over the section's pass (`cover 10%` to `cover 90%`): in, hold, out. Pass any element as `mascot`; it's `aria-hidden`.

The section clips with `overflow: clip`. Not `hidden`: that would make the section a scroll container and freeze the mascot.

<!-- source: components/motion/mascot-peek.tsx -->
```tsx
import type { CSSProperties, ReactNode } from "react";

/**
 * A mascot or object that peeks into a section from its edge as the section scrolls in:
 * up from the bottom, or in from a side, tipping upright as it arrives, then ducking
 * back out as the section leaves. Scroll-linked, CSS only. Without support, or with
 * reduced motion, it simply sits at its peeking spot.
 *
 * The section clips with `overflow: clip`, not `hidden`: a hidden-overflow parent
 * becomes a scroll container and the scroll timeline would stop following the page.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-mascot-peek { position: relative; overflow: clip; view-timeline-name: --drape-peek; }
.drape-mascot-peek__body { position: absolute; z-index: 1; pointer-events: none; }
.drape-mascot-peek[data-from="bottom"] .drape-mascot-peek__body { bottom: 0; right: var(--peek-inset, 10%); transform-origin: 50% 100%; }
.drape-mascot-peek[data-from="left"] .drape-mascot-peek__body { left: 0; bottom: var(--peek-inset, 10%); transform-origin: 0% 100%; }
.drape-mascot-peek[data-from="right"] .drape-mascot-peek__body { right: 0; bottom: var(--peek-inset, 10%); transform-origin: 100% 100%; }
@keyframes drape-peek-bottom {
  0%, 100% { transform: translateY(100%) rotate(-10deg); }
  35%, 65% { transform: translateY(var(--peek-show, 0%)) rotate(0deg); }
}
@keyframes drape-peek-left {
  0%, 100% { transform: translateX(-100%) rotate(20deg); }
  35%, 65% { transform: translateX(var(--peek-show, 0%)) rotate(0deg); }
}
@keyframes drape-peek-right {
  0%, 100% { transform: translateX(100%) rotate(-20deg); }
  35%, 65% { transform: translateX(var(--peek-show, 0%)) rotate(0deg); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-mascot-peek__body {
      animation: auto linear both;
      animation-timeline: --drape-peek;
      animation-range: cover 10% cover 90%;
    }
    [data-from="bottom"] > .drape-mascot-peek__body { animation-name: drape-peek-bottom; }
    [data-from="left"] > .drape-mascot-peek__body { animation-name: drape-peek-left; }
    [data-from="right"] > .drape-mascot-peek__body { animation-name: drape-peek-right; }
  }
}
}
`;

interface MascotPeekProps {
  /** The section's own content. */
  children: ReactNode;
  /** The mascot or object. Decorative: keep it `aria-hidden`. */
  mascot: ReactNode;
  from?: "bottom" | "left" | "right";
  /** How far along the edge it sits, e.g. "10%". */
  inset?: string;
  /** How much of it stays tucked out of view at its peak, e.g. "30%". "0%" shows all of it. */
  tuck?: string;
  className?: string;
}

export function MascotPeek({
  children,
  mascot,
  from = "bottom",
  inset,
  tuck,
  className = "",
}: MascotPeekProps) {
  const sign = from === "left" ? "-" : "";
  const style = {
    ...(inset ? { "--peek-inset": inset } : {}),
    ...(tuck ? { "--peek-show": `${sign}${tuck}` } : {}),
  } as CSSProperties;
  return (
    <section data-from={from} className={`drape-mascot-peek ${className}`} style={style}>
      <style href="drapeui-mascot-peek" precedence="drapeui">
        {css}
      </style>
      {children}
      <div aria-hidden className="drape-mascot-peek__body">
        {mascot}
      </div>
    </section>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `tuck` (how much stays hidden) | `40%` | `25%` | `10%` |
| Idle wave or blink | none | blink | wave and blink |

- `from="bottom"` reads as curious, a side reads as playful.
- Give the mascot your theme colours so it follows the design.

## Accessibility

- Decorative, so it's hidden from screen readers.
- With reduced motion it sits still at its peeking spot, and any idle animation stops.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#mascot-peek).
