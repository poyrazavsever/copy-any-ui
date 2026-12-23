---
name: parallax
title: Parallax
category: scroll
summary: A layer that drifts slower or faster than the page as it scrolls past, with pure CSS.
---

# Parallax

Background shapes or an image drift a little slower than the page, and foreground pieces a little faster. The scene gains depth as it passes through the view.

## Use it for

- Decorative shapes, a hero image or a section illustration.
- Not for text people are reading, buttons or form fields. Not more than one parallax scene per screen.

## Build it

No JavaScript. It uses CSS scroll-driven animations (`animation-timeline: view()`). Browsers that don't support them show a still layer, which is fine. Works in server components.

The timeline follows the nearest scrolling ancestor. An `overflow: hidden` parent counts as one, so clip the scene with `overflow: clip` instead.

<!-- source: components/motion/parallax.tsx -->
```tsx
import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * A layer that drifts slower or faster than the page as it scrolls past, driven by
 * CSS scroll-driven animations. Where those aren't supported it simply stays in place.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes cui-parallax {
  from { transform: translate3d(0, calc(var(--parallax-offset, 40px) * -1), 0); }
  to { transform: translate3d(0, var(--parallax-offset, 40px), 0); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .cui-parallax {
      will-change: transform;
      animation: cui-parallax auto linear both;
      animation-timeline: view();
      animation-range: cover;
    }
  }
}
}
`;

interface ParallaxProps {
  children?: ReactNode;
  as?: ElementType;
  className?: string;
  /**
   * How far, in px, the layer lags behind the scroll over its whole pass through the view.
   * Positive moves slower (feels further away), negative moves faster (feels closer).
   */
  offset?: number;
}

export function Parallax({
  children,
  as: Tag = "div",
  className = "",
  offset = 40,
}: ParallaxProps) {
  return (
    <Tag
      className={`cui-parallax ${className}`}
      style={{ "--parallax-offset": `${offset}px` } as CSSProperties}
    >
      <style href="copy-any-ui-parallax" precedence="copy-any-ui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
```

```tsx
<section className="relative overflow-clip">
  <Parallax offset={80} className="absolute inset-0 -z-10">
    <img src="/hero-shapes.svg" alt="" className="size-full object-cover" />
  </Parallax>
  <Parallax offset={-24}>
    <h1>Built for depth</h1>
  </Parallax>
</section>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `offset` (back layer) | `24` | `60` | `100` |
| `offset` (front layer) | `0` | `-16` | `-32` |

- **Timing:** it follows the scroll itself, so the motion tokens don't apply. Distance is the only knob.
- **Layers:** two or three layers at clearly different offsets read as depth. Five read as noise.
- **Editorial or calm designs:** one slow back layer, no front layer.

## Accessibility

- With reduced motion, or without browser support, the layers stay still.
- Keep decorative layers `aria-hidden` or give images an empty `alt`.
