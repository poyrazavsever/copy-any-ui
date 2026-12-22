import type { ElementType, ReactNode } from "react";

/**
 * A product frame that tilts up and grows to full size as it scrolls into view, like a
 * screen being lifted toward the reader. CSS scroll-driven animations only; where they
 * aren't supported, or motion is reduced, the frame simply sits flat at full size.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-scroll-scale {
  from { transform: perspective(1200px) rotateX(var(--scale-tilt, 18deg)) scale(var(--scale-from, 0.86)); }
  to { transform: perspective(1200px) rotateX(0deg) scale(1); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-scroll-scale {
      transform-origin: 50% 100%;
      animation: drape-scroll-scale auto linear both;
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
    <Tag className={`drape-scroll-scale ${className}`}>
      <style href="drapeui-scroll-scale" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
