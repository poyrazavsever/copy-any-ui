import type { CSSProperties, ReactNode } from "react";

/**
 * A mascot or object that peeks into a section from its edge as the section scrolls in:
 * up from the bottom, or in from a side, tipping upright as it arrives, then ducking
 * back out as the section leaves. Scroll-linked, CSS only. Without support, or with
 * reduced motion, it simply sits at its peeking spot.
 *
 * The section clips with `overflow: clip`, not `hidden`: a hidden-overflow parent
 * becomes a scroll container and the scroll timeline would stop following the page.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-mascot-peek { position: relative; overflow: clip; view-timeline-name: --drape-peek; }
.drape-mascot-peek__body { position: absolute; z-index: 1; pointer-events: none; }
.drape-mascot-peek[data-from="bottom"] .drape-mascot-peek__body { bottom: 0; right: var(--peek-inset, 10%); transform-origin: 50% 100%; }
.drape-mascot-peek[data-from="left"] .drape-mascot-peek__body { left: 0; bottom: var(--peek-inset, 10%); transform-origin: 0% 100%; }
.drape-mascot-peek[data-from="right"] .drape-mascot-peek__body { right: 0; bottom: var(--peek-inset, 10%); transform-origin: 100% 100%; }
@keyframes drape-peek-bottom {
  0%, 100% { transform: translateY(100%) rotate(-10deg); }
  35%, 65% { transform: translateY(var(--peek-show, 0%)) rotate(0deg); }
}
@keyframes drape-peek-left {
  0%, 100% { transform: translateX(-100%) rotate(20deg); }
  35%, 65% { transform: translateX(var(--peek-show, 0%)) rotate(0deg); }
}
@keyframes drape-peek-right {
  0%, 100% { transform: translateX(100%) rotate(-20deg); }
  35%, 65% { transform: translateX(var(--peek-show, 0%)) rotate(0deg); }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-mascot-peek__body {
      animation: auto linear both;
      animation-timeline: --drape-peek;
      animation-range: cover 10% cover 90%;
    }
    [data-from="bottom"] > .drape-mascot-peek__body { animation-name: drape-peek-bottom; }
    [data-from="left"] > .drape-mascot-peek__body { animation-name: drape-peek-left; }
    [data-from="right"] > .drape-mascot-peek__body { animation-name: drape-peek-right; }
  }
}
}
`;

interface MascotPeekProps {
  /** The section's own content. */
  children: ReactNode;
  /** The mascot or object. Decorative: keep it `aria-hidden`. */
  mascot: ReactNode;
  from?: "bottom" | "left" | "right";
  /** How far along the edge it sits, e.g. "10%". */
  inset?: string;
  /** How much of it stays tucked out of view at its peak, e.g. "30%". "0%" shows all of it. */
  tuck?: string;
  className?: string;
}

export function MascotPeek({
  children,
  mascot,
  from = "bottom",
  inset,
  tuck,
  className = "",
}: MascotPeekProps) {
  const sign = from === "left" ? "-" : "";
  const style = {
    ...(inset ? { "--peek-inset": inset } : {}),
    ...(tuck ? { "--peek-show": `${sign}${tuck}` } : {}),
  } as CSSProperties;
  return (
    <section data-from={from} className={`drape-mascot-peek ${className}`} style={style}>
      <style href="drapeui-mascot-peek" precedence="drapeui">
        {css}
      </style>
      {children}
      <div aria-hidden className="drape-mascot-peek__body">
        {mascot}
      </div>
    </section>
  );
}
