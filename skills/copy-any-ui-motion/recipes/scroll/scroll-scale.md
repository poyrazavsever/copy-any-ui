---
name: scroll-scale
title: Scroll scale
category: scroll
summary: A product frame that tilts up and grows to full size as it scrolls into view, with pure CSS.
---

# Scroll scale

A product screenshot starts slightly smaller and tilted back, like a screen lying on a desk, and lifts toward the reader to full size as it scrolls into view.

## Use it for

- One product frame below the hero.
- Not for text, and not more than once per page.

## Build it

No JavaScript. A CSS scroll-driven animation on `transform` only, finished when the frame is halfway through the view. Without support it sits flat at full size.

<!-- source: components/motion/scroll-scale.tsx -->
```tsx
import type { ElementType, ReactNode } from "react";

/**
 * A product frame that tilts up and grows to full size as it scrolls into view, like a
 * screen being lifted toward the reader. CSS scroll-driven animations only; where they
 * aren't supported, or motion is reduced, the frame simply sits flat at full size.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes cui-scroll-scale {
  from { transform: perspective(1200px) rotateX(var(--scale-tilt, 18deg)) scale(var(--scale-from, 0.86)); }
  to { transform: perspective(1200px) rotateX(0deg) scale(1); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .cui-scroll-scale {
      transform-origin: 50% 100%;
      animation: cui-scroll-scale auto linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 50%;
    }
  }
}
}
`;

export function ScrollScale({
  children,
  as: Tag = "div",
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={`cui-scroll-scale ${className}`}>
      <style href="copy-any-ui-scroll-scale" precedence="copy-any-ui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Tilt | `8deg` | `18deg` | `24deg` |
| Start scale | `0.94` | `0.86` | `0.8` |

- It's scroll-linked, so motion tokens don't apply.

## Accessibility

- With reduced motion, or without support, the frame sits flat at full size.

Tested in Chromium, Firefox and WebKit.
