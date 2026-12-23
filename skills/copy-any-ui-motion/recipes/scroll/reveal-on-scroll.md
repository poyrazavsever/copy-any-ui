---
name: reveal-on-scroll
title: Reveal on scroll
category: scroll
summary: Content that fades and rises into place the first time it scrolls into view.
---

# Reveal on scroll

A section, card or image starts slightly lower, transparent and soft. The first time it comes into view it settles into place. It happens once, so scrolling back up doesn't replay it.

## Use it for

- Feature cards, testimonials, pricing tiers and section headings on a landing page.
- Starting another recipe, like [split reveal](../text/split-reveal.md), when it scrolls into view.
- Not for content above the fold that people need right away, or for app screens people use every day. Not for long feeds where every row would animate.
- Not on every section. When everything fades in, it's a sign of a generated page; reveal the two or three sections where arrival means something.

## Build it

One small client component with an `IntersectionObserver`. Siblings that enter together get an `index`, and each step waits one `--cui-stagger`. For a whole grid at once, see [stagger list](stagger-list.md).

<!-- source: components/motion/reveal-on-scroll.tsx -->
```tsx
"use client";

import { type CSSProperties, type ElementType, type ReactNode, useEffect, useRef } from "react";

/**
 * Fades and rises its content into place the first time it scrolls into view.
 * Pass `index` to stagger siblings that enter together. Content is only hidden once the
 * script has run, and never when it's already on screen, so the page stays readable if
 * JavaScript is slow, fails or is off.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.cui-reveal-on-scroll {
  transition:
    opacity var(--cui-duration-slow, 420ms) var(--cui-ease-out, cubic-bezier(0.16, 1, 0.3, 1)),
    transform var(--cui-duration-slow, 420ms) var(--cui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)),
    filter var(--cui-duration-slow, 420ms) var(--cui-ease-out, cubic-bezier(0.16, 1, 0.3, 1));
  transition-delay: calc(var(--reveal-index, 0) * var(--cui-stagger, 40ms));
}
.cui-reveal-on-scroll[data-pending]:not([data-shown]) {
  opacity: 0;
  transform: translateY(var(--reveal-distance, 16px));
  filter: blur(var(--reveal-blur, 4px));
}
@media (prefers-reduced-motion: reduce) {
  .cui-reveal-on-scroll[data-pending]:not([data-shown]) {
    opacity: 1;
    transform: none;
    filter: none;
  }
}
}
`;

interface RevealOnScrollProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Position among siblings; each step waits one `--cui-stagger`. */
  index?: number;
  /** How far below its place it starts, e.g. "16px". */
  distance?: string;
  /** How soft it starts, e.g. "4px". "0px" for none. */
  blur?: string;
  /** How much must be visible before it reveals, from 0 to 1. */
  threshold?: number;
}

export function RevealOnScroll({
  children,
  as: Tag = "div",
  className = "",
  index = 0,
  distance,
  blur,
  threshold = 0.2,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => el.setAttribute("data-shown", "");
    if (typeof IntersectionObserver === "undefined") return show();
    // Already on screen when the script arrives: leave it alone rather than hide and replay it.
    if (el.getBoundingClientRect().top < window.innerHeight) return show();
    el.setAttribute("data-pending", "");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          show();
          observer.disconnect();
        }
      },
      // Start a little before the bottom edge so it is moving as it arrives.
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const style = {
    "--reveal-index": index,
    ...(distance ? { "--reveal-distance": distance } : {}),
    ...(blur ? { "--reveal-blur": blur } : {}),
  } as CSSProperties;

  return (
    <Tag ref={ref} className={`cui-reveal-on-scroll ${className}`} style={style}>
      <style href="copy-any-ui-reveal-on-scroll" precedence="copy-any-ui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
```

```tsx
<RevealOnScroll as="section" className="space-y-4">
  <h2>Everything in one place</h2>
</RevealOnScroll>

{cards.map((card, i) => (
  <RevealOnScroll key={card.id} index={i}>
    <FeatureCard {...card} />
  </RevealOnScroll>
))}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `distance` | `8px` | `16px` | `24px` |
| `blur` | `0px` | `4px` | `6px` |
| `threshold` | `0.3` | `0.2` | `0.1` |

- **Timing:** duration and curve come from `--cui-duration-slow`, `--cui-ease-out` and `--cui-ease-spring`, so a springy design overshoots on arrival.
- **Editorial designs:** no blur, a small distance, and reveal whole sections rather than each card.
- **Keep the stagger short.** Past five or six items, cap `index` so the last one doesn't wait too long.

## Accessibility

- With reduced motion the content is simply there.
- Content is in the DOM from the start, so screen readers and search engines see it. Only its look changes.
- Content is hidden until the component hydrates. Don't wrap the hero, or anything that must show before JavaScript loads.
