---
name: scroll-progress
title: Scroll progress
category: scroll
summary: A thin bar at the top that fills as the reader scrolls through the page.
---

# Scroll progress

A thin bar across the top of the window grows from left to right as the reader moves down the page. It's full at the end.

## Use it for

- Long articles, docs pages and changelogs.
- Not for short pages, app screens or landing pages, where there's nothing to finish.

## Build it

CSS scroll-driven animations (`animation-timeline: scroll()`) drive the bar, so it never lags behind the scroll. Where they aren't supported, a small listener sets the same value once per frame. Only `transform` changes.

`scroller="page"` fixes it to the top of the window. `scroller="parent"` makes it sticky inside a scrolling box; place it as that box's first child.

<!-- source: components/motion/scroll-progress.tsx -->
```tsx
"use client";

import { useEffect, useRef } from "react";

/**
 * A thin bar that fills as the reader scrolls, over a faint track so it reads as progress
 * and not as a stray border. CSS scroll-driven animations do the work; a small scroll
 * listener stands in where they aren't supported.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-scroll-progress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
.drape-scroll-progress {
  transform-origin: 0 50%;
  transform: scaleX(var(--progress, 0));
}
@supports (animation-timeline: scroll()) {
  .drape-scroll-progress {
    animation: drape-scroll-progress auto linear both;
  }
  .drape-scroll-progress[data-scroller="page"] { animation-timeline: scroll(root block); }
  .drape-scroll-progress[data-scroller="parent"] { animation-timeline: scroll(nearest block); }
}
}
`;

interface ScrollProgressProps {
  /**
   * "page" fixes the bar to the top of the window. "parent" makes it sticky at the top of
   * its parent, which must be the scrolling element (place the bar as its first child).
   */
  scroller?: "page" | "parent";
  /** Bar thickness, e.g. "4px". */
  height?: string;
  /** Classes for the filled bar. */
  className?: string;
  /** Classes for the track behind it. Pass "bg-transparent" for no track. */
  trackClassName?: string;
}

export function ScrollProgress({
  scroller = "page",
  height = "4px",
  className = "bg-primary",
  trackClassName = "bg-primary/15",
}: ScrollProgressProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar || CSS.supports("animation-timeline: scroll()")) return;
    const box =
      scroller === "page" ? document.documentElement : (bar.parentElement?.parentElement ?? null);
    const target: HTMLElement | Window | null = scroller === "page" ? window : box;
    if (!box || !target) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = box.scrollHeight - box.clientHeight;
      bar.style.setProperty("--progress", String(max > 0 ? box.scrollTop / max : 0));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scroller]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none top-0 z-50 ${
        scroller === "page" ? "fixed inset-x-0" : "sticky w-full"
      } ${trackClassName}`}
      style={{ height }}
    >
      <style href="drapeui-scroll-progress" precedence="drapeui">
        {css}
      </style>
      <div
        ref={ref}
        data-scroller={scroller}
        className={`drape-scroll-progress h-full ${className}`}
      />
    </div>
  );
}
```

```tsx
// In the article layout.
<ScrollProgress />

// Inside a scrolling panel.
<div className="h-96 overflow-y-auto">
  <ScrollProgress scroller="parent" className="bg-chart-2" />
  <Article />
</div>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `height` | `3px` | `4px` | `5px` |
| `trackClassName` | `bg-transparent` | `bg-primary/15` | `bg-primary/20` |

- **Track:** keep a faint track behind the bar. In testing, a bare bar along the top edge read as a stray border, not as progress.
| `className` | `bg-muted-foreground/40` | `bg-primary` | `bg-primary` with rounded end |

- **Timing:** it tracks the scroll position exactly, so there's no duration to tune.
- **Under a sticky header:** use `scroller="page"` and add `top-14` (or the header's height) to `className`.
- **Bold designs:** a gradient from `primary` to a chart colour.

## Accessibility

- It moves only when the reader scrolls, so it stays on with reduced motion.
- It's decorative and `aria-hidden`. Don't use it to carry information that isn't elsewhere.
