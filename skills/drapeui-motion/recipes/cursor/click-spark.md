---
name: click-spark
title: Click spark
category: cursor
summary: A small burst of lines from the point you click, cleaned up as soon as it has played.
---

# Click spark

Click, and eight short strokes shoot out from that point and fade in about half a second, like a spark off a flint. A small reward on a playful surface.

## Use it for

- A playful app, a game, a streak or a check-in: places where a click is a small celebration.
- Not on every click of a serious app; it's a reward, not feedback for routine actions.

## Build it

A client component around an area. On `pointerdown` it adds one small SVG at the click point; each line is a dash travelling outward (`stroke-dashoffset`) and fading. The SVG removes itself when it has played (with a timer as a backstop), so a hundred clicks leave nothing behind: in the lab, 20 rapid clicks left 0 sparks 1.5s later. The sparks never take the pointer, so the button under them still gets its click and focus.

<!-- source: components/motion/click-spark.tsx -->
```tsx
"use client";

import { type ReactNode, useRef } from "react";

/**
 * A small burst of lines from the point you click, like a spark off a flint: eight short
 * strokes shoot out and fade in about half a second. It confirms a click on a playful
 * surface. The sparks are drawn in one SVG that is removed as soon as it has played, and
 * they never take the pointer. Not shown with reduced motion.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-spark-area { position: relative; }
/* A real size: browsers don't paint an SVG that is 0 × 0, even with overflow visible. */
.drape-spark { position: absolute; width: 100px; height: 100px; margin: -50px 0 0 -50px; overflow: visible; pointer-events: none; z-index: 5; }
.drape-spark line { stroke: var(--spark-color, var(--primary, currentColor)); stroke-width: 2.5; stroke-linecap: round;
  stroke-dasharray: 10 40; stroke-dashoffset: 10;
  animation: drape-spark var(--spark-duration, 500ms) var(--dui-ease-out, ease-out) forwards; }
@keyframes drape-spark {
  0% { stroke-dashoffset: 10; opacity: 1; }
  60% { opacity: 1; }
  100% { stroke-dashoffset: -26; opacity: 0; }
}
}
`;

interface ClickSparkProps {
  children: ReactNode;
  color?: string;
  /** Number of lines in a burst. */
  count?: number;
  className?: string;
}

export function ClickSpark({ children, color, count = 8, className = "" }: ClickSparkProps) {
  const area = useRef<HTMLDivElement>(null);

  const spark = (e: React.PointerEvent) => {
    const el = area.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "drape-spark");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "-50 -50 100 100");
    svg.style.left = `${e.clientX - box.left}px`;
    svg.style.top = `${e.clientY - box.top}px`;
    if (color) svg.style.setProperty("--spark-color", color);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", String(Math.cos(a) * 8));
      line.setAttribute("y1", String(Math.sin(a) * 8));
      line.setAttribute("x2", String(Math.cos(a) * 44));
      line.setAttribute("y2", String(Math.sin(a) * 44));
      svg.appendChild(line);
    }
    el.appendChild(svg);
    // Remove it once played, so a hundred clicks leave nothing behind.
    svg.lastElementChild?.addEventListener("animationend", () => svg.remove(), { once: true });
    setTimeout(() => svg.remove(), 1500);
  };

  return (
    <div ref={area} className={`drape-spark-area ${className}`} onPointerDown={spark}>
      <style href="drapeui-click-spark" precedence="drapeui">
        {css}
      </style>
      {children}
    </div>
  );
}
```

```tsx
<ClickSpark color="var(--primary)">
  <Button>Check in</Button>
</ClickSpark>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `count` | `6` | `8` | `12` |
| `--spark-duration` | `400ms` | `500ms` | `650ms` |

## Accessibility

- Decoration only (`aria-hidden`); the click itself does the work.
- Not shown with reduced motion.
