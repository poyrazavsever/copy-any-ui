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
.drape-shrink-header { position: sticky; top: 0; z-index: 40; }
.drape-shrink-header::before {
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: color-mix(in oklab, var(--background) 82%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
  opacity: 0;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
.drape-shrink-header__inner {
  transform-origin: 50% 0;
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
.drape-shrink-header[data-scrolled]::before { opacity: 1; }
.drape-shrink-header[data-scrolled] .drape-shrink-header__inner { transform: translateY(-8px) scale(0.96); }
@media (prefers-reduced-motion: reduce) {
  .drape-shrink-header::before, .drape-shrink-header__inner { transition: none; }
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
      <header ref={header} className={`drape-shrink-header ${className}`}>
        <style href="drapeui-shrink-header" precedence="drapeui">
          {css}
        </style>
        <div className="drape-shrink-header__inner">{children}</div>
      </header>
    </>
  );
}
