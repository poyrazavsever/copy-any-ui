---
name: morph-shape
title: Morph shape
category: object
summary: An SVG shape that flows into the next one as a process, a choice or a step changes.
---

# Morph shape

Change `d` and the shape flows to its new outline. Change it again halfway and it continues from what is on screen.

## Use it for

- A process with stages: clay to bowl, dough to loaf, seed to plant, sketch to building.
- Progress that means something: a cup that fills as a form is completed.
- Not for icons that swap in 150ms; a crossfade does that job.

## Build it

A client component that renders one `<path>`, so it drops into any SVG. Every shape needs the same commands in the same order. Draw the most complex one first, copy its path, and only move the numbers for the others. If the commands differ, it switches at once instead of tearing.

Drive it from anything that has steps: buttons, tabs, a form's progress, or the step in view in a [sticky story](../scroll/sticky-story.md).

<!-- source: components/motion/morph-shape.tsx -->
```tsx
"use client";

import { type SVGProps, useEffect, useRef, useState } from "react";

/**
 * An SVG path that flows from one shape to the next when `d` changes: a lump becomes a bowl, a
 * seed becomes a plant. The shapes must use the same commands in the same order (draw one, then
 * move its points for the others), so every number has a partner to travel to.
 */

const NUMBERS = /-?\d*\.?\d+(?:e-?\d+)?/gi;
const skeleton = (d: string) => d.replace(NUMBERS, "#").replace(/[\s,]+/g, " ");

function between(from: string, to: string, t: number) {
  const a = from.match(NUMBERS) ?? [];
  let i = 0;
  return to.replace(NUMBERS, (n) => {
    const start = Number(a[i++] ?? n);
    return String(Math.round((start + (Number(n) - start) * t) * 100) / 100);
  });
}

interface MorphShapeProps extends Omit<SVGProps<SVGPathElement>, "d"> {
  d: string;
  /** In ms. Left out, it is three times the design's slow duration. */
  duration?: number;
}

export function MorphShape({ d, duration, ...props }: MorphShapeProps) {
  const [shown, setShown] = useState(d);
  const current = useRef(d);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const from = current.current;
    if (from === d) return;
    const show = (next: string) => {
      current.current = next;
      setShown(next);
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || skeleton(from) !== skeleton(d)) {
      show(d);
      return;
    }
    const token =
      path.current && getComputedStyle(path.current).getPropertyValue("--dui-duration-slow");
    const slow = Number.parseFloat(token || "") * (token && /\ds$/.test(token.trim()) ? 1000 : 1);
    const ms = duration ?? (slow || 400) * 3;
    let begin = 0;
    let frame = requestAnimationFrame(function step(now) {
      begin ||= now;
      const t = Math.min(1, (now - begin) / ms);
      // Interrupted halfway, the next morph starts from the shape on screen.
      show(t === 1 ? d : between(from, d, 1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [d, duration]);

  return <path ref={path} d={shown} {...props} />;
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `duration` | leave out: 3 × `--dui-duration-slow` | leave out | leave out |

- **More than an outline:** stack several `MorphShape`s with the same steps for a body, a rim and a shadow.
- **Colour:** give the path a CSS transition on `fill` so it changes material as it changes shape.

## Accessibility

- Name the current stage in the SVG's `aria-label` or in text beside it.
- With reduced motion the new shape appears at once.
