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

No JavaScript. A typed CSS custom property (`@property --cui-count`) is animated on a view timeline and shown with `counter()`. The real value is always in the HTML for search engines and screen readers, and is what shows without support or with reduced motion. Whole numbers only.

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
@property --cui-count {
  syntax: "<integer>";
  inherits: false;
  initial-value: 0;
}
@layer theme, base, components, utilities;
@layer components {
.cui-scroll-counter { font-variant-numeric: tabular-nums; }
.cui-scroll-counter > [data-count] { display: none; }
@keyframes cui-scroll-counter {
  from { --cui-count: 0; }
  to { --cui-count: var(--count-to); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .cui-scroll-counter > [data-value] { display: none; }
    .cui-scroll-counter > [data-count] {
      display: inline;
      counter-reset: cui-count var(--cui-count);
      animation: cui-scroll-counter auto linear both;
      animation-timeline: view();
      animation-range: entry 50% cover 50%;
    }
    .cui-scroll-counter > [data-count]::after { content: counter(cui-count); }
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
    <span className={`cui-scroll-counter ${className}`}>
      <style href="copy-any-ui-scroll-counter" precedence="copy-any-ui">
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

Tested in Chromium, Firefox and WebKit.
