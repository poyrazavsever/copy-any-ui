---
name: scroll-counter
title: Scroll counter
category: scroll
summary: A number that climbs as the reader scrolls past it, tied to scroll position instead of time.
---

# Scroll counter

A figure climbs from zero to its value as it scrolls up into view, and runs back down if the reader scrolls back. It never plays on its own: when the reader stops, it stops.

## Use it for

- One row of figures where watching them grow is the point: a year in review, a growth story.
- Not for prices, balances or any number people need right away. For most stat rows the plain number is better; see the scroll guide.

## Build it

No JavaScript. A typed CSS custom property (`@property --drape-count`) is animated on a view timeline and shown with `counter()`. The real value is always in the HTML for search engines and screen readers, and is what shows without support or with reduced motion. Whole numbers only.

<!-- source: components/motion/scroll-counter.tsx -->
```tsx
import type { CSSProperties } from "react";

/**
 * A number that climbs as the reader scrolls past it, tied to scroll position rather than
 * time, so it never replays on its own and stops when the reader stops. CSS only (a typed
 * custom property counted with `counter()`); the real value is always in the HTML for
 * search engines and screen readers, and is what shows where scroll-driven animations
 * aren't supported or motion is reduced.
 */
const css = `
@property --drape-count {
  syntax: "<integer>";
  inherits: false;
  initial-value: 0;
}
@layer theme, base, components, utilities;
@layer components {
.drape-scroll-counter { font-variant-numeric: tabular-nums; }
.drape-scroll-counter > [data-count] { display: none; }
@keyframes drape-scroll-counter {
  from { --drape-count: 0; }
  to { --drape-count: var(--count-to); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-scroll-counter > [data-value] { display: none; }
    .drape-scroll-counter > [data-count] {
      display: inline;
      counter-reset: drape-count var(--drape-count);
      animation: drape-scroll-counter auto linear both;
      animation-timeline: view();
      animation-range: entry 50% cover 50%;
    }
    .drape-scroll-counter > [data-count]::after { content: counter(drape-count); }
  }
}
}
`;

interface ScrollCounterProps {
  /** A whole number. */
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function ScrollCounter({
  value,
  prefix = "",
  suffix = "",
  className = "",
}: ScrollCounterProps) {
  return (
    <span className={`drape-scroll-counter ${className}`}>
      <style href="drapeui-scroll-counter" precedence="drapeui">
        {css}
      </style>
      {prefix}
      <span data-value>{value}</span>
      <span data-count aria-hidden style={{ "--count-to": value } as CSSProperties} />
      <span className="sr-only">{value}</span>
      {suffix}
    </span>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Range | `entry 100% cover 50%` | `entry 50% cover 50%` | `entry 0% cover 40%` |

- It's scroll-linked, so motion tokens don't apply.

## Accessibility

- The counting digits are `aria-hidden`; screen readers hear the real value once.
- With reduced motion, or without support, the real number is shown.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#scroll-counter).
