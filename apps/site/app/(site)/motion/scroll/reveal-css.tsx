import type { ElementType, ReactNode } from "react";

/**
 * Lab comparison for reveal-on-scroll: the same fade-and-rise driven only by CSS
 * scroll-driven animations, with no JavaScript. It plays forwards and backwards with the
 * scroll instead of once.
 */
const css = `
@keyframes drape-reveal-css {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-reveal-css {
      animation: drape-reveal-css auto linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 80%;
    }
  }
}
`;

export function RevealCss({
  children,
  as: Tag = "div",
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={`drape-reveal-css ${className}`}>
      <style href="drapeui-reveal-css" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
