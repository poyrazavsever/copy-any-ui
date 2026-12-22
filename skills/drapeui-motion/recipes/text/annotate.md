---
name: annotate
title: Annotate
category: text
summary: A hand-drawn underline, circle, box, strike or highlighter that draws itself on a phrase once it's on screen.
---

# Annotate

Marks a word or a short phrase the way a pen would: a hand-drawn underline, a circle, a box, a strike-through or a highlighter stroke, drawn in once the phrase is fully on screen. Several marks with growing delays read like someone annotating as they talk.

## Use it for

- Pointing at the one phrase that matters in a paragraph or headline.
- Not on many phrases at once; then nothing stands out.

## Build it

Each mark is one SVG stroke, drawn with `stroke-dashoffset` from 1 to 0 on a `pathLength` of 1. The path is written in a small box and scaled to the phrase's real size in pixels before drawing, so the stroke keeps one weight and the pen draws the whole length; letting a stretched `viewBox` do the scaling made long phrases draw only partly. The highlighter is a band of colour that grows from the left behind the letters. The wrapper is an inline element, not inline-block: an inline-block reads to screen readers as a separate word, so "why," was heard as "why ,".

<!-- source: components/motion/annotate.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Marks a word or a short phrase the way a pen would: a hand-drawn underline, a circle, a
 * box, a strike-through or a highlighter stroke, drawn in once the phrase is fully on
 * screen. Each mark is a single stroke, so it draws like a pen and keeps one weight at any
 * size. Decoration only: if the mark means something (deleted, important), say it in the
 * markup too, with `<del>` or `<strong>`. For short phrases on one line.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
/* Inline, not inline-block: an inline-block reads to screen readers as a separate word, so "why," became "why ,". */
.drape-annotate { position: relative; white-space: nowrap; }
.drape-annotate svg { position: absolute; pointer-events: none; overflow: visible; color: var(--annotate-color, var(--primary)); }
.drape-annotate path { fill: none; stroke: currentColor; stroke-width: var(--annotate-width, 2.5px); stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 1; stroke-dashoffset: 1;
  transition: stroke-dashoffset var(--annotate-duration, calc(var(--dui-duration-slow, 320ms) * 2.2)) var(--dui-ease-in-out, ease-in-out) var(--annotate-delay, 0ms); }
.drape-annotate[data-shown] path { stroke-dashoffset: 0; }
/* Placed from the middle of the line box, so line height doesn't push the marks off the letters. */
.drape-annotate[data-type="underline"] svg { left: -2%; width: 104%; top: calc(50% + 0.38em); height: 0.3em; }
.drape-annotate[data-type="strike"] svg { left: -3%; width: 106%; top: calc(50% - 0.12em); height: 0.25em; }
.drape-annotate[data-type="circle"] svg { left: -12%; width: 124%; top: calc(50% - 0.95em); height: 1.9em; }
.drape-annotate[data-type="box"] svg { left: -6%; width: 112%; top: calc(50% - 0.78em); height: 1.56em; }
/* The highlighter is a band of colour that grows from the left behind the letters. */
.drape-annotate[data-type="highlight"] {
  background: linear-gradient(var(--annotate-color, color-mix(in oklab, var(--primary) 22%, transparent)) 0 0) no-repeat 0 62% / 0% 0.72em;
  transition: background-size var(--annotate-duration, calc(var(--dui-duration-slow, 320ms) * 2.2)) var(--dui-ease-in-out, ease-in-out) var(--annotate-delay, 0ms); }
.drape-annotate[data-type="highlight"][data-shown] { background-size: 100% 0.72em; }
@media (prefers-reduced-motion: reduce) { .drape-annotate, .drape-annotate path { transition: none; } }
}
`;

// Paths in a 100 × 10 (or 100 × 40) box, drawn the way a hand would: slightly off, overshooting.
// They're scaled to the mark's real size in pixels before drawing, so the stroke keeps one
// weight and the pen draws the whole length (a stretched viewBox gets both wrong).
const PATHS = {
  underline: { box: "0 0 100 10", d: "M1 6.5 C 20 4, 45 7.5, 62 5.5 S 90 4, 99 5" },
  strike: { box: "0 0 100 10", d: "M1 6 C 25 4.5, 60 6.5, 99 4" },
  circle: {
    box: "0 0 100 40",
    d: "M58 3 C 30 1, 4 7, 3 20 C 2 33, 28 39, 52 38 C 78 37, 98 31, 97 18 C 96 6, 72 1, 44 4",
  },
  box: { box: "0 0 100 40", d: "M2 3 L 98 2 L 97 38 L 3 37 Z" },
} as const;

export type AnnotateType = keyof typeof PATHS | "highlight";

export function Annotate({
  type = "underline",
  children,
  delay = 0,
  show,
  className = "",
}: {
  type?: AnnotateType;
  children: ReactNode;
  /** Wait after it's on screen, in ms; use it to mark several phrases one after another. */
  delay?: number;
  /** Draw it yourself instead of when it scrolls into view. */
  show?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [seen, setSeen] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (show !== undefined || !ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 1 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [show]);
  const p = type === "highlight" ? null : PATHS[type];
  const [, , bw, bh] = p ? p.box.split(" ").map(Number) : [0, 0, 1, 1];
  const w = size?.w ?? bw;
  const hgt = size?.h ?? bh;
  let axis = 0;
  const d = p?.d.replace(/-?\d+(\.\d+)?/g, (n) => {
    const v = Number(n) * (axis++ % 2 === 0 ? w / bw : hgt / bh);
    return v.toFixed(1);
  });
  return (
    <span
      ref={ref}
      className={`drape-annotate ${className}`}
      data-type={type}
      data-shown={(show ?? seen) || undefined}
      style={{ "--annotate-delay": `${delay}ms` } as React.CSSProperties}
    >
      <style href="drapeui-annotate" precedence="drapeui">
        {css}
      </style>
      {children}
      {p && (
        <svg ref={svg} aria-hidden viewBox={`0 0 ${w} ${hgt}`}>
          <path d={d} pathLength={1} />
        </svg>
      )}
    </span>
  );
}
```

```tsx
<Annotate type="underline">one thing</Annotate>
<Annotate type="circle" delay={600}>why</Annotate>
<Annotate type="highlight" delay={1200}>gets out of the way</Annotate>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Draw | `--dui-duration-slow` × 2.2 | same | same |
| `--annotate-width` | `2px` | `2.5px` | `3px` |

- For phrases on one line; the marks don't follow a line break.
- If the mark means something (deleted, important), say it in the markup too: `<del>`, `<strong>`.

## Accessibility

- Marks are decoration and `aria-hidden`; the text reads normally.
- With reduced motion the marks are simply there.
