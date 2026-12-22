import type { ComponentProps, CSSProperties } from "react";
import { Button } from "@/components/ui/button";

/**
 * A primary button with a diagonal sheen that sweeps across it every few seconds,
 * and once more on hover. The sheen uses the button's text colour, so it shows in light and dark.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-shimmer-idle {
  0% { transform: translateX(-100%); }
  28%, 100% { transform: translateX(100%); }
}
@keyframes drape-shimmer-hover {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}
.drape-shimmer {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}
.drape-shimmer::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 38%,
    color-mix(in oklab, currentColor var(--shimmer-strength, 35%), transparent) 50%,
    transparent 62%
  );
  transform: translateX(-100%);
  animation: drape-shimmer-idle var(--shimmer-every, 3.2s) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1))
    var(--shimmer-delay, 0.6s) infinite;
}
.drape-shimmer:hover::after,
.drape-shimmer:focus-visible::after {
  animation: drape-shimmer-hover calc(var(--dui-duration-slow, 400ms) * 2)
    var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)) both;
}
@media (prefers-reduced-motion: reduce) {
  .drape-shimmer::after {
    animation: none;
    opacity: 0;
  }
}
}
`;

type ShimmerProps = Omit<ComponentProps<typeof Button>, "style"> & {
  style?: CSSProperties;
  /** Time between sweeps when idle, e.g. "3.2s". */
  every?: string;
  /** How bright the sheen is, as a percentage of the text colour. */
  strength?: string;
};

export function Shimmer({ every, strength, className = "", style, ...props }: ShimmerProps) {
  const vars = {
    ...(every ? { "--shimmer-every": every } : {}),
    ...(strength ? { "--shimmer-strength": strength } : {}),
    ...style,
  } as CSSProperties;
  return (
    <>
      <style href="drapeui-shimmer" precedence="drapeui">
        {css}
      </style>
      <Button className={`drape-shimmer ${className}`} style={vars} {...props} />
    </>
  );
}
