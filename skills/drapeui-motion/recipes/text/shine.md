---
name: shine
title: Shine
category: text
summary: A soft band of light that sweeps across a headline's letters, once or on a slow loop.
---

# Shine

A soft band of light passes across the letters of a headline, from left to right, as if it caught the light. It plays once as the text appears, or every few seconds on a loop.

## Use it for

- One short headline or a badge you want noticed: a launch title, "New", a pricing tier.
- Not for paragraphs, and not next to another moving effect. One shine per screen.

## Build it

CSS only, so it works in server components. The text is filled with a wide gradient (`background-clip: text`) and the gradient's position slides across. Only the paint changes: no layout, and the text never moves. The fill goes transparent, not the colour, so `currentColor` in the gradient keeps the text's own colour.

<!-- source: components/motion/shine.tsx -->
```tsx
import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * A soft band of light that sweeps across a headline's letters, once as it appears or
 * on a slow loop. Only the paint changes; the text never moves.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-shine {
  from { background-position: 100% 0; }
  to { background-position: 0 0; }
}
@keyframes drape-shine-loop {
  0% { background-position: 100% 0; }
  45%, 100% { background-position: 0 0; }
}
.drape-shine {
  display: inline-block;
  background-image: linear-gradient(
    var(--shine-angle, 100deg),
    currentColor 0 36%,
    color-mix(in oklab, var(--shine-color, white) 55%, currentColor) 44%,
    var(--shine-color, color-mix(in oklab, currentColor 18%, white)) 50%,
    color-mix(in oklab, var(--shine-color, white) 55%, currentColor) 56%,
    currentColor 64% 100%
  );
  background-size: 300% 100%;
  background-position: 100% 0;
  -webkit-background-clip: text;
  background-clip: text;
  /* Fill, not color, goes transparent, so currentColor in the gradient stays the text colour. */
  -webkit-text-fill-color: transparent;
  animation: drape-shine calc(var(--dui-duration-slow, 400ms) * 3.5)
    var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1)) var(--shine-delay, 200ms) both;
}
.drape-shine[data-loop] {
  animation: drape-shine-loop var(--shine-period, 4s) ease-in-out var(--shine-delay, 200ms)
    infinite both;
}
@media (prefers-reduced-motion: reduce) {
  .drape-shine,
  .drape-shine[data-loop] {
    animation: none;
  }
}
}
`;

interface ShineProps {
  children: ReactNode;
  /** Sweep again every few seconds instead of once. */
  loop?: boolean;
  /** Colour of the band. Defaults to a near-white tint of the text colour, which shows on any dark text. */
  color?: string;
  /** Time between sweeps when looping, e.g. "6s". */
  period?: string;
  as?: ElementType;
  className?: string;
}

export function Shine({
  children,
  loop = false,
  color,
  period,
  as: Tag = "span",
  className = "",
}: ShineProps) {
  const style = {
    ...(color ? { "--shine-color": color } : {}),
    ...(period ? { "--shine-period": period } : {}),
  } as CSSProperties;

  return (
    <Tag className={`drape-shine ${className}`} style={style} data-loop={loop ? "" : undefined}>
      <style href="drapeui-shine" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
```

```tsx
<Shine as="h1" className="text-5xl font-bold">Made to be noticed</Shine>
<Shine loop period="6s">New</Shine>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `period` (loop) | `7s` | `4s` | `3s` |
| `color` | the default near-white | the default | a saturated accent |
| `--shine-angle` | `90deg` | `100deg` | `115deg` |

- **Timing:** a single sweep lasts 3.5 × `--dui-duration-slow` with `--dui-ease-out`.
- **Visibility:** the default band is a near-white tint of the text colour with soft edges, wide enough to see on dark text. On light text (dark mode) pass a `color` with a hue, or the band disappears into the letters. The first version mixed the primary into the band, and on a black primary it was barely visible.
- **Below the fold:** start it when it scrolls into view; see [reveal on scroll](../scroll/reveal-on-scroll.md).

## Accessibility

- The text stays real text and keeps its colour between sweeps, so contrast is the same as without the effect. Check the band colour against the background too.
- With reduced motion there is no sweep.
