---
name: draw-path
title: Draw path
category: scroll
summary: A line that draws itself as the reader scrolls, its tip level with the middle of the screen.
---

# Draw path

A line between milestones, a route or a hand-drawn underline draws itself as the page scrolls, its tip staying level with the middle of the screen, so it feels like the reader is drawing it.

## Use it for

- Timelines, roadmaps, "how it works" steps joined by a path.
- Not for data charts, where the line carries values people need to read.

## Build it

A client component, because of one browser trap. The SVG stretches to its box and keeps an even stroke with `vector-effect: non-scaling-stroke`, and that breaks the usual `pathLength` trick: dashes are measured on screen, so the line draws as a few broken pieces. So the line's on-screen length is measured once (and again on resize) and the CSS scroll-driven animation runs `stroke-dashoffset` from that length to 0. Without JavaScript the whole line simply shows.

<!-- source: components/motion/draw-path.tsx -->
```tsx
"use client";

import { type CSSProperties, useEffect, useRef } from "react";

/**
 * A line that draws itself as the reader scrolls, its tip staying level with the middle of
 * the screen: a route between milestones, an underline, a signature. CSS scroll-driven
 * animation of `stroke-dashoffset`. Without support, without JavaScript, or with reduced
 * motion, the whole line is shown.
 *
 * The SVG stretches to fill its box and keeps an even stroke (`non-scaling-stroke`). That
 * combination breaks `pathLength`: dashes are measured on screen, so a dash "the length
 * of the path" draws as a few broken pieces. So the line's on-screen length is measured
 * once, and again whenever the box resizes.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-draw-path path { fill: none; stroke: currentColor; stroke-linecap: round; }
.drape-draw-path[data-measured] path { stroke-dasharray: var(--draw-len) var(--draw-len); }
@keyframes drape-draw-path {
  from { stroke-dashoffset: var(--draw-len); }
  to { stroke-dashoffset: 0; }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-draw-path[data-measured] path {
      animation: drape-draw-path auto linear both;
      animation-timeline: --drape-draw;
      animation-range: var(--draw-range, cover 50vh cover calc(100% - 50vh));
    }
    .drape-draw-path { view-timeline-name: --drape-draw; }
  }
}
}
`;

interface DrawPathProps {
  /** The SVG path data. */
  d: string;
  /** The SVG viewBox the path is drawn in. */
  viewBox: string;
  /** Stroke width in screen pixels, whatever the SVG's size. */
  width?: number;
  className?: string;
  /**
   * When to draw. The default keeps the tip level with the middle of the screen; for a
   * short underline try "entry 100% cover 50%".
   */
  range?: string;
  style?: CSSProperties;
}

export function DrawPath({ d, viewBox, width = 3, className = "", range, style }: DrawPathProps) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const box = svg.current;
    const line = path.current;
    if (!box || !line) return;
    const measure = () => {
      const m = line.getScreenCTM();
      if (!m) return;
      const total = line.getTotalLength();
      let length = 0;
      let prev: DOMPoint | null = null;
      for (let i = 0; i <= 200; i++) {
        const p = line.getPointAtLength((total * i) / 200).matrixTransform(m);
        if (prev) length += Math.hypot(p.x - prev.x, p.y - prev.y);
        prev = p;
      }
      box.style.setProperty("--draw-len", `${Math.ceil(length) + 2}px`);
      box.setAttribute("data-measured", "");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svg}
      aria-hidden
      viewBox={viewBox}
      preserveAspectRatio="none"
      className={`drape-draw-path ${className}`}
      style={{ ...(range ? { "--draw-range": range } : {}), ...style } as CSSProperties}
    >
      <style href="drapeui-draw-path" precedence="drapeui">
        {css}
      </style>
      <path ref={path} d={d} strokeWidth={width} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `width` | `2` | `3` | `4` |
| Curve | gentle | S-bends | loops |

- The default `range` keeps the tip at the middle of the screen. For a short underline, try `entry 100% cover 50%`.

## Accessibility

- Decorative, so it's `aria-hidden`; the milestones carry the meaning.
- With reduced motion, or without support, the whole line is shown.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#draw-path).
