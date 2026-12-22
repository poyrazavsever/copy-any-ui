import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * An image or panel that opens out of a smaller, rounded window as it scrolls into view.
 * CSS scroll-driven animations do the work; where they aren't supported it is simply shown.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-mask-reveal {
  from { clip-path: inset(var(--mask-inset, 12%) round var(--mask-radius, 32px)); }
  to { clip-path: inset(0 round var(--radius, 12px)); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-mask-reveal {
      animation: drape-mask-reveal auto linear both;
      animation-timeline: view();
      animation-range: entry 10% cover 45%;
    }
  }
}
}
`;

interface MaskRevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** How far in from each edge the window starts, e.g. "12%". */
  inset?: string;
}

export function MaskReveal({ children, as: Tag = "div", className = "", inset }: MaskRevealProps) {
  return (
    <Tag
      className={`drape-mask-reveal overflow-hidden ${className}`}
      style={inset ? ({ "--mask-inset": inset } as CSSProperties) : undefined}
    >
      <style href="drapeui-mask-reveal" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
