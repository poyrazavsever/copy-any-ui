import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * A layer that drifts slower or faster than the page as it scrolls past, driven by
 * CSS scroll-driven animations. Where those aren't supported it simply stays in place.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-parallax {
  from { transform: translate3d(0, calc(var(--parallax-offset, 40px) * -1), 0); }
  to { transform: translate3d(0, var(--parallax-offset, 40px), 0); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-parallax {
      will-change: transform;
      animation: drape-parallax auto linear both;
      animation-timeline: view();
      animation-range: cover;
    }
  }
}
}
`;

interface ParallaxProps {
  children?: ReactNode;
  as?: ElementType;
  className?: string;
  /**
   * How far, in px, the layer lags behind the scroll over its whole pass through the view.
   * Positive moves slower (feels further away), negative moves faster (feels closer).
   */
  offset?: number;
}

export function Parallax({
  children,
  as: Tag = "div",
  className = "",
  offset = 40,
}: ParallaxProps) {
  return (
    <Tag
      className={`drape-parallax ${className}`}
      style={{ "--parallax-offset": `${offset}px` } as CSSProperties}
    >
      <style href="drapeui-parallax" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
