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
