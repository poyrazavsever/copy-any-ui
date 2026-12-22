---
name: smart-header
title: Smart header
category: scroll
summary: A header that slides away while the reader scrolls down and comes back as soon as they scroll up.
---

# Smart header

The header gets out of the way while someone reads down the page and slides back the moment they scroll up, which is exactly when they're looking for it. At the very top of the page it always shows.

## Use it for

- Long pages, articles and docs, especially on phones where height is scarce.
- Not for apps where the header holds controls people use constantly.

## Build it

A client component. One scroll listener, throttled to animation frames, flips a `data-hidden` attribute once the reader has moved `threshold` pixels in one direction; a CSS transition moves the header. Only `transform` changes, so nothing below shifts. It stays shown while anything inside it has focus, so keyboard users never lose it.

<!-- source: components/motion/smart-header.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A header that slides out of the way while the reader scrolls down and comes back as
 * soon as they scroll up, so it's there when they look for it and gone while they read.
 * It always shows at the top of the page and while anything inside it has focus.
 * One scroll listener, throttled to animation frames, flips one attribute; a CSS
 * transition does the moving. Only `transform` changes, so nothing below shifts.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-smart-header {
  position: sticky; top: 0; z-index: 40;
  transition: transform var(--dui-duration-slow, 300ms) var(--dui-ease-out, ease-out);
}
.drape-smart-header::before {
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: color-mix(in oklab, var(--background) 85%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.drape-smart-header[data-hidden]:not(:focus-within) { transform: translateY(-100%); }
@media (prefers-reduced-motion: reduce) {
  .drape-smart-header { transition: none; }
}
}
`;

interface SmartHeaderProps {
  children: ReactNode;
  className?: string;
  /** Pixels of scroll in one direction before it hides or shows, so a jitter doesn't flicker it. */
  threshold?: number;
}

export function SmartHeader({ children, className = "", threshold = 8 }: SmartHeaderProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - last;
      if (y <= header.offsetHeight) header.removeAttribute("data-hidden");
      else if (delta > threshold) header.setAttribute("data-hidden", "");
      else if (delta < -threshold) header.removeAttribute("data-hidden");
      else return; // Not far enough yet: keep measuring from the same point.
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);

  return (
    <header ref={ref} className={`drape-smart-header ${className}`}>
      <style href="drapeui-smart-header" precedence="drapeui">
        {css}
      </style>
      {children}
    </header>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Transition | `--dui-duration-slow` + ease-out | `--dui-duration-slow` + ease-out | `--dui-duration-base` + spring |
| `threshold` | `16` | `8` | `6` |

## Accessibility

- It shows whenever something inside has focus.
- With reduced motion it switches without sliding.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#smart-header).
