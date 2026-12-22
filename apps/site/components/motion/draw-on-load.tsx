import type { CSSProperties } from "react";

/**
 * A mark or icon that draws its outline as the page first paints, then fills in: a logo
 * signing itself, a checkmark, an illustration. Pure CSS on `stroke-dashoffset`, so it
 * plays with the first paint. With reduced motion the finished mark is shown.
 *
 * The SVG keeps its aspect ratio, so `pathLength` measures the path correctly. (Stretched
 * SVGs with an even stroke need measuring; see draw-path.)
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-draw-on-load path {
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  fill: currentColor;
  fill-opacity: 1;
  animation:
    drape-draw-on-load-stroke calc(var(--dui-duration-slow, 320ms) * 4) var(--dui-ease-in-out, ease-in-out) both,
    drape-draw-on-load-fill var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out) both;
  animation-delay:
    calc(var(--draw-delay, 0ms) + var(--i, 0) * var(--dui-duration-base, 200ms)),
    calc(var(--draw-delay, 0ms) + var(--dui-duration-slow, 320ms) * 3.5);
}
.drape-draw-on-load[data-fill="none"] path { fill: none; animation-name: drape-draw-on-load-stroke, none; }
@keyframes drape-draw-on-load-stroke { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes drape-draw-on-load-fill { from { fill-opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-draw-on-load path { animation: none; }
}
}
`;

interface DrawOnLoadProps {
  /** One or more SVG path strings, drawn one after another. */
  paths: string[];
  viewBox: string;
  /** Stroke width in the SVG's own units. */
  width?: number;
  /** Fill the shapes in once they're drawn, or leave them as outlines. */
  fill?: boolean;
  /** Accessible name. Leave out for a decorative mark. */
  label?: string;
  className?: string;
  delay?: string;
}

export function DrawOnLoad({
  paths,
  viewBox,
  width = 2,
  fill = true,
  label,
  className = "",
  delay,
}: DrawOnLoadProps) {
  return (
    <svg
      viewBox={viewBox}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-fill={fill ? undefined : "none"}
      className={`drape-draw-on-load ${className}`}
      style={(delay ? { "--draw-delay": delay } : {}) as CSSProperties}
    >
      <style href="drapeui-draw-on-load" precedence="drapeui">
        {css}
      </style>
      {paths.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          strokeWidth={width}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </svg>
  );
}
