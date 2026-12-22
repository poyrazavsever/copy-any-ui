---
name: scroll-rows
title: Scroll rows
category: scroll
summary: Rows of big words that slide sideways in opposite directions, but only while the reader scrolls.
---

# Scroll rows

Two or three rows of large words slide sideways in opposite directions as the section passes, like a marquee that only moves when the reader does. It gives a statement section energy without anything moving on its own.

## Use it for

- A loud statement or a list of values between sections.
- Not for anything people need to read in full; the rows run off the edges.

## Build it

No JavaScript. Each row repeats its words so there are no gaps, and a CSS scroll-driven animation moves it along the section's pass. Only the first copy is read out; the repeats are `aria-hidden`.

<!-- source: components/motion/scroll-rows.tsx -->
```tsx
import type { CSSProperties } from "react";

/**
 * Rows of large words that slide sideways in opposite directions as the section scrolls
 * past, like a marquee that only moves when the reader does. CSS scroll-driven
 * animations; each row repeats its words so there are no gaps. Without support, or with
 * reduced motion, the rows sit still.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-scroll-rows { overflow: clip; }
.drape-scroll-rows__row { display: flex; width: max-content; gap: 0.5em; white-space: nowrap; }
@keyframes drape-scroll-row {
  from { transform: translateX(calc(var(--row-dir) * var(--row-travel, 12%) - 25%)); }
  to { transform: translateX(calc(var(--row-dir) * var(--row-travel, 12%) * -1 - 25%)); }
}
.drape-scroll-rows__row { transform: translateX(-25%); }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-scroll-rows { view-timeline-name: --drape-rows; }
    .drape-scroll-rows__row {
      animation: drape-scroll-row auto linear both;
      animation-timeline: --drape-rows;
      animation-range: cover;
    }
  }
}
}
`;

interface ScrollRowsProps {
  /** One string per row. Rows alternate direction. */
  rows: string[];
  className?: string;
  /** Classes for each row, e.g. type size and colour. */
  rowClassName?: string;
  /** How far each row travels over the section's pass, as a share of its width, e.g. "12%". */
  travel?: string;
}

export function ScrollRows({ rows, className = "", rowClassName = "", travel }: ScrollRowsProps) {
  return (
    <div
      className={`drape-scroll-rows ${className}`}
      style={(travel ? { "--row-travel": travel } : {}) as CSSProperties}
    >
      <style href="drapeui-scroll-rows" precedence="drapeui">
        {css}
      </style>
      {rows.map((row, i) => (
        <div
          key={row}
          className={`drape-scroll-rows__row ${rowClassName}`}
          style={{ "--row-dir": i % 2 ? 1 : -1 } as CSSProperties}
        >
          <span>{row}</span>
          <span aria-hidden>{row}</span>
          <span aria-hidden>{row}</span>
          <span aria-hidden>{row}</span>
        </div>
      ))}
    </div>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `travel` | `6%` | `12%` | `18%` |
| Rows | 1–2 | 2–3 | 3 |

## Accessibility

- Each row is read out once.
- With reduced motion, or without support, the rows sit still.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#scroll-rows).
