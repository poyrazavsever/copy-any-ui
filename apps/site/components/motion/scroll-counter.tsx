import type { CSSProperties } from "react";

/**
 * A number that climbs as the reader scrolls past it, tied to scroll position rather than
 * time, so it never replays on its own and stops when the reader stops. CSS only (a typed
 * custom property counted with `counter()`); the real value is always in the HTML for
 * search engines and screen readers, and is what shows where scroll-driven animations
 * aren't supported or motion is reduced.
 */
const css = `
@property --drape-count {
  syntax: "<integer>";
  inherits: false;
  initial-value: 0;
}
@layer theme, base, components, utilities;
@layer components {
.drape-scroll-counter { font-variant-numeric: tabular-nums; }
.drape-scroll-counter > [data-count] { display: none; }
@keyframes drape-scroll-counter {
  from { --drape-count: 0; }
  to { --drape-count: var(--count-to); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-scroll-counter > [data-value] { display: none; }
    .drape-scroll-counter > [data-count] {
      display: inline;
      counter-reset: drape-count var(--drape-count);
      animation: drape-scroll-counter auto linear both;
      animation-timeline: view();
      animation-range: entry 50% cover 50%;
    }
    .drape-scroll-counter > [data-count]::after { content: counter(drape-count); }
  }
}
}
`;

interface ScrollCounterProps {
  /** A whole number. */
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function ScrollCounter({
  value,
  prefix = "",
  suffix = "",
  className = "",
}: ScrollCounterProps) {
  return (
    <span className={`drape-scroll-counter ${className}`}>
      <style href="drapeui-scroll-counter" precedence="drapeui">
        {css}
      </style>
      {prefix}
      <span data-value>{value}</span>
      <span data-count aria-hidden style={{ "--count-to": value } as CSSProperties} />
      <span className="sr-only">{value}</span>
      {suffix}
    </span>
  );
}
