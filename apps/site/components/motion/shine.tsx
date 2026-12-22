import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * A soft band of light that sweeps across a headline's letters, once as it appears or
 * on a slow loop. Only the paint changes; the text never moves.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-shine {
  from { background-position: 100% 0; }
  to { background-position: 0 0; }
}
@keyframes drape-shine-loop {
  0% { background-position: 100% 0; }
  45%, 100% { background-position: 0 0; }
}
.drape-shine {
  display: inline-block;
  background-image: linear-gradient(
    var(--shine-angle, 100deg),
    currentColor 0 36%,
    color-mix(in oklab, var(--shine-color, white) 55%, currentColor) 44%,
    var(--shine-color, color-mix(in oklab, currentColor 18%, white)) 50%,
    color-mix(in oklab, var(--shine-color, white) 55%, currentColor) 56%,
    currentColor 64% 100%
  );
  background-size: 300% 100%;
  background-position: 100% 0;
  -webkit-background-clip: text;
  background-clip: text;
  /* Fill, not color, goes transparent, so currentColor in the gradient stays the text colour. */
  -webkit-text-fill-color: transparent;
  animation: drape-shine calc(var(--dui-duration-slow, 400ms) * 3.5)
    var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1)) var(--shine-delay, 200ms) both;
}
.drape-shine[data-loop] {
  animation: drape-shine-loop var(--shine-period, 4s) ease-in-out var(--shine-delay, 200ms)
    infinite both;
}
@media (prefers-reduced-motion: reduce) {
  .drape-shine,
  .drape-shine[data-loop] {
    animation: none;
  }
}
}
`;

interface ShineProps {
  children: ReactNode;
  /** Sweep again every few seconds instead of once. */
  loop?: boolean;
  /** Colour of the band. Defaults to a near-white tint of the text colour, which shows on any dark text. */
  color?: string;
  /** Time between sweeps when looping, e.g. "6s". */
  period?: string;
  as?: ElementType;
  className?: string;
}

export function Shine({
  children,
  loop = false,
  color,
  period,
  as: Tag = "span",
  className = "",
}: ShineProps) {
  const style = {
    ...(color ? { "--shine-color": color } : {}),
    ...(period ? { "--shine-period": period } : {}),
  } as CSSProperties;

  return (
    <Tag className={`drape-shine ${className}`} style={style} data-loop={loop ? "" : undefined}>
      <style href="drapeui-shine" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
