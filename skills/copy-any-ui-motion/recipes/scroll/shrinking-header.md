---
name: shrinking-header
title: Shrinking header
category: scroll
summary: A sticky header that tightens and gains a blurred background once the page has scrolled a little.
---

# Shrinking header

At the top of the page the header sits open and transparent. After a few pixels of scroll it tightens a little and a blurred, slightly see-through background fades in behind it, so it stays readable over content.

## Use it for

- Any page with a sticky header over varied content.
- Not when the header must stay the same size for alignment, such as in apps with a fixed sidebar.

## Build it

A client component. A small sentinel at the top of the page and an `IntersectionObserver` flip one `data-scrolled` attribute; CSS transitions handle the rest, so there's no work on every scroll frame. Only `transform` and `opacity` change, so the content below never shifts.

<!-- source: components/motion/shrinking-header.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A sticky header that tightens and gains a solid, blurred background once the page has
 * scrolled a little. A sentinel element and an IntersectionObserver flip one attribute;
 * CSS transitions do the rest, so there's no work on every scroll frame. Only `transform`
 * and `opacity` change: the header's own height never animates, so nothing below shifts.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.cui-shrink-header { position: sticky; top: 0; z-index: 40; }
.cui-shrink-header::before {
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: color-mix(in oklab, var(--background) 82%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
  opacity: 0;
  transition: opacity var(--cui-duration-base, 200ms) var(--cui-ease-out, ease-out);
}
.cui-shrink-header__inner {
  transform-origin: 50% 0;
  transition: transform var(--cui-duration-base, 200ms) var(--cui-ease-out, ease-out);
}
.cui-shrink-header[data-scrolled]::before { opacity: 1; }
.cui-shrink-header[data-scrolled] .cui-shrink-header__inner { transform: translateY(-8px) scale(0.96); }
@media (prefers-reduced-motion: reduce) {
  .cui-shrink-header::before, .cui-shrink-header__inner { transition: none; }
}
}
`;

export function ShrinkingHeader({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const header = useRef<HTMLElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = header.current;
    const s = sentinel.current;
    if (!h || !s) return;
    const observer = new IntersectionObserver(([e]) => {
      if (e) h.toggleAttribute("data-scrolled", !e.isIntersecting);
    });
    observer.observe(s);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute top-0 h-12 w-px" />
      <header ref={header} className={`cui-shrink-header ${className}`}>
        <style href="copy-any-ui-shrink-header" precedence="copy-any-ui">
          {css}
        </style>
        <div className="cui-shrink-header__inner">{children}</div>
      </header>
    </>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Scale when scrolled | `0.98` | `0.96` | `0.94` |
| Transition | `--cui-duration-base` | `--cui-duration-base` | `--cui-duration-fast` + spring |

## Accessibility

- With reduced motion the change is instant.
- The background keeps text readable over any content; check the blur colour in dark mode.

Tested in Chromium, Firefox and WebKit.
