"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A scrolling box for a wide or tall table whose header row and first column stay put, each
 * with a soft shadow that fades in only once something has scrolled under it. At rest the
 * table looks flat; scroll sideways and the first column lifts, scroll down and the header
 * does. Mark the header row `data-sticky-head`, each first-column cell `data-sticky-col` (the
 * header's first cell gets both) and give them an opaque background. The box is focusable,
 * so the keyboard can scroll it. Scroll position is written to attributes, not state, so
 * scrolling never re-renders the table.
 */
const css = `
.drape-scroll { overflow: auto; overscroll-behavior-x: contain; }
.drape-scroll:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: 2px; }
.drape-scroll [data-sticky-head] { position: sticky; top: 0; z-index: 2; }
.drape-scroll [data-sticky-col] { position: sticky; left: 0; z-index: 1; }
.drape-scroll [data-sticky-head] [data-sticky-col], .drape-scroll [data-sticky-head][data-sticky-col] { z-index: 3; }
.drape-scroll [data-sticky-head]::after, .drape-scroll [data-sticky-col]::after {
  content: ""; position: absolute; pointer-events: none; opacity: 0;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-scroll [data-sticky-head]::after { left: 0; right: 0; top: 100%; height: 0.75rem;
  background: linear-gradient(to bottom, oklch(0 0 0 / 0.12), transparent); }
.drape-scroll [data-sticky-col]::after { top: 0; bottom: 0; left: 100%; width: 0.75rem;
  background: linear-gradient(to right, oklch(0 0 0 / 0.12), transparent); }
.dark .drape-scroll [data-sticky-head]::after { background: linear-gradient(to bottom, oklch(0 0 0 / 0.5), transparent); }
.dark .drape-scroll [data-sticky-col]::after { background: linear-gradient(to right, oklch(0 0 0 / 0.5), transparent); }
.drape-scroll[data-y] [data-sticky-head]::after { opacity: 1; }
.drape-scroll[data-x] [data-sticky-col]::after { opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  .drape-scroll [data-sticky-head]::after, .drape-scroll [data-sticky-col]::after { transition: none; }
}
`;

interface ScrollShadowProps {
  children: ReactNode;
  /** Names the region for screen readers: "Monthly usage by project". */
  label: string;
  /** Size the box here: a max height for vertical scroll, rounded corners and so on. */
  className?: string;
}

export function ScrollShadow({ children, label, className = "" }: ScrollShadowProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      el.toggleAttribute("data-x", el.scrollLeft > 1);
      el.toggleAttribute("data-y", el.scrollTop > 1);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={ref}
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard
      tabIndex={0}
      className={`drape-scroll ${className}`}
    >
      <style href="drapeui-scroll-shadow" precedence="drapeui">
        {css}
      </style>
      {children}
    </section>
  );
}
