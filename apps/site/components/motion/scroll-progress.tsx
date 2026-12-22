"use client";

import { useEffect, useRef } from "react";

/**
 * A thin bar that fills as the reader scrolls, over a faint track so it reads as progress
 * and not as a stray border. CSS scroll-driven animations do the work; a small scroll
 * listener stands in where they aren't supported.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-scroll-progress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
.drape-scroll-progress {
  transform-origin: 0 50%;
  transform: scaleX(var(--progress, 0));
}
@supports (animation-timeline: scroll()) {
  .drape-scroll-progress {
    animation: drape-scroll-progress auto linear both;
  }
  .drape-scroll-progress[data-scroller="page"] { animation-timeline: scroll(root block); }
  .drape-scroll-progress[data-scroller="parent"] { animation-timeline: scroll(nearest block); }
}
}
`;

interface ScrollProgressProps {
  /**
   * "page" fixes the bar to the top of the window. "parent" makes it sticky at the top of
   * its parent, which must be the scrolling element (place the bar as its first child).
   */
  scroller?: "page" | "parent";
  /** Bar thickness, e.g. "4px". */
  height?: string;
  /** Classes for the filled bar. */
  className?: string;
  /** Classes for the track behind it. Pass "bg-transparent" for no track. */
  trackClassName?: string;
}

export function ScrollProgress({
  scroller = "page",
  height = "4px",
  className = "bg-primary",
  trackClassName = "bg-primary/15",
}: ScrollProgressProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar || CSS.supports("animation-timeline: scroll()")) return;
    const box =
      scroller === "page" ? document.documentElement : (bar.parentElement?.parentElement ?? null);
    const target: HTMLElement | Window | null = scroller === "page" ? window : box;
    if (!box || !target) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = box.scrollHeight - box.clientHeight;
      bar.style.setProperty("--progress", String(max > 0 ? box.scrollTop / max : 0));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scroller]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none top-0 z-50 ${
        scroller === "page" ? "fixed inset-x-0" : "sticky w-full"
      } ${trackClassName}`}
      style={{ height }}
    >
      <style href="drapeui-scroll-progress" precedence="drapeui">
        {css}
      </style>
      <div
        ref={ref}
        data-scroller={scroller}
        className={`drape-scroll-progress h-full ${className}`}
      />
    </div>
  );
}
