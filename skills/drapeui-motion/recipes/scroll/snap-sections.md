---
name: snap-sections
title: Snap sections
category: scroll
summary: Full-screen sections that settle into place when scrolling stops, with pure CSS.
---

# Snap sections

Each section fills the screen, and when the reader stops scrolling the page settles so a section lines up with the top. It's `proximity` by default: it only settles when it's already close, so long sections can still be read.

## Use it for

- Presentations, product tours and portfolios where every screen is one idea.
- Not for pages with sections taller than the screen with `mandatory`, which traps readers between snap points.

## Build it

No JavaScript. CSS scroll snap on a full-height scrolling container. `mandatory` always lands on a section; only use it when every section fits on one screen.

<!-- source: components/motion/snap-sections.tsx -->
```tsx
import type { ReactNode } from "react";

/**
 * Full-screen sections that settle into place when scrolling stops. Pure CSS scroll snap
 * on a scrolling container, `proximity` by default so long sections can still be read
 * and nothing traps the reader.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-snap { height: 100dvh; overflow-y: auto; scroll-snap-type: y var(--snap-strictness, proximity); }
.drape-snap > * { scroll-snap-align: start; min-height: 100dvh; }
@media (prefers-reduced-motion: no-preference) {
  .drape-snap { scroll-behavior: smooth; }
}
}
`;

export function SnapSections({
  children,
  mandatory = false,
  className = "",
}: {
  children: ReactNode;
  /** Always land on a section. Only for short sections that fit one screen. */
  mandatory?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`drape-snap ${className}`}
      style={mandatory ? ({ "--snap-strictness": "mandatory" } as React.CSSProperties) : undefined}
    >
      <style href="drapeui-snap" precedence="drapeui">
        {css}
      </style>
      {children}
    </div>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Strictness | `proximity` | `proximity` | `mandatory` (short sections only) |

## Accessibility

- Keyboard, Page Down and screen readers move through sections normally.
- Smooth scrolling to a snap point is turned off with reduced motion.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#snap-sections).
