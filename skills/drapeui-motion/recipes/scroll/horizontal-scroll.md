---
name: horizontal-scroll
title: Horizontal scroll
category: scroll
summary: A row of panels that slides sideways while the page scrolls down, then lets the page carry on.
---

# Horizontal scroll

The section pins to the screen, and scrolling down moves a row of panels sideways, one pixel across for every pixel down. When the last panel arrives, the page scrolls on.

## Use it for

- A gallery of work, a timeline, or four to six product screens on a desktop landing page.
- Not for content people must read closely, and not on phones: there it becomes an ordinary swipeable row with snap points.

## Build it

A client component. It measures the row, sets the section's height to the viewport plus the row's overflow, and moves the row with `transform` from a `requestAnimationFrame`-throttled scroll listener. A `ResizeObserver` keeps the height right when panels load or the window resizes.

<!-- source: components/motion/horizontal-scroll.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A row of panels that slides sideways while the page scrolls down: the section pins to
 * the screen and vertical scroll moves the row. Below 768px and with reduced motion it
 * becomes an ordinary swipeable row with snap points, and the page scrolls normally.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-hscroll__pin { position: sticky; top: 0; height: 100vh; overflow: hidden; display: flex; align-items: center; }
.drape-hscroll__track { display: flex; gap: var(--hscroll-gap, 24px); padding-inline: var(--hscroll-pad, 24px); will-change: transform; }
.drape-hscroll__track > * { flex: none; }
@media (max-width: 767px), (prefers-reduced-motion: reduce) {
  .drape-hscroll { height: auto !important; }
  .drape-hscroll__pin { position: static; height: auto; overflow-x: auto; scroll-snap-type: x mandatory; }
  .drape-hscroll__track { transform: none !important; }
  .drape-hscroll__track > * { scroll-snap-align: start; }
}
}
`;

export function HorizontalScroll({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = section.current;
    const t = track.current;
    if (!s || !t) return;
    const plain = window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)");
    let distance = 0;
    let frame = 0;

    const measure = () => {
      if (plain.matches) {
        s.style.height = "";
        return;
      }
      distance = Math.max(0, t.scrollWidth - window.innerWidth);
      // Scrolling down by `distance` moves the row by `distance`: one to one.
      s.style.height = `${window.innerHeight + distance}px`;
      update();
    };
    const update = () => {
      frame = 0;
      if (plain.matches) return;
      const progress = Math.min(1, Math.max(0, -s.getBoundingClientRect().top / distance || 0));
      t.style.transform = `translate3d(${-progress * distance}px, 0, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(t);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    plain.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      plain.removeEventListener("change", measure);
    };
  }, []);

  return (
    <section ref={section} className={`drape-hscroll relative ${className}`}>
      <style href="drapeui-hscroll" precedence="drapeui">
        {css}
      </style>
      <div className="drape-hscroll__pin">
        <div ref={track} className="drape-hscroll__track">
          {children}
        </div>
      </div>
    </section>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Panels | 3–4 wide panels | 4–6 | 5–7 narrower |
| Gap | `32px` | `24px` | `16px` |

- Start and end with a panel fully on screen, so the section has a clear beginning and end.
- It's scroll-linked, so motion tokens don't apply.

## Accessibility

- With reduced motion, and below 768px, the page scrolls normally and the row scrolls sideways on its own, with snap points.
- Panels stay in the DOM in reading order, so keyboard and screen readers reach every one.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#horizontal-scroll).
