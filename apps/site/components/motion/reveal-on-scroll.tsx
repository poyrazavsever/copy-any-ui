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
.drape-reveal-on-scroll {
  transition:
    opacity var(--dui-duration-slow, 420ms) var(--dui-ease-out, cubic-bezier(0.16, 1, 0.3, 1)),
    transform var(--dui-duration-slow, 420ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)),
    filter var(--dui-duration-slow, 420ms) var(--dui-ease-out, cubic-bezier(0.16, 1, 0.3, 1));
  transition-delay: calc(var(--reveal-index, 0) * var(--dui-stagger, 40ms));
}
.drape-reveal-on-scroll[data-pending]:not([data-shown]) {
  opacity: 0;
  transform: translateY(var(--reveal-distance, 16px));
  filter: blur(var(--reveal-blur, 4px));
}
@media (prefers-reduced-motion: reduce) {
  .drape-reveal-on-scroll[data-pending]:not([data-shown]) {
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
  /** Position among siblings; each step waits one `--dui-stagger`. */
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
    <Tag ref={ref} className={`drape-reveal-on-scroll ${className}`} style={style}>
      <style href="drapeui-reveal-on-scroll" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
