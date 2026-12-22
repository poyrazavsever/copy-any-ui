import type { CSSProperties } from "react";

/**
 * A faint line or dot grid behind a section, fading out toward the edges, with an
 * optional slow pan. Pure CSS. Put it inside a `relative isolate overflow-hidden` parent.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-grid-pattern {
  to { transform: translate3d(var(--grid-cell), var(--grid-cell), 0); }
}
.drape-grid-pattern {
  mask-image: radial-gradient(ellipse var(--grid-fade, 70%) var(--grid-fade, 70%) at 50% 50%, #000 30%, transparent 100%);
}
.drape-grid-pattern > span {
  position: absolute;
  inset: calc(var(--grid-cell) * -1) 0 0 calc(var(--grid-cell) * -1);
  background-size: var(--grid-cell) var(--grid-cell);
}
.drape-grid-pattern[data-variant="lines"] > span {
  background-image:
    linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px);
}
.drape-grid-pattern[data-variant="dots"] > span {
  background-image: radial-gradient(circle at 1px 1px, var(--grid-color) 1px, transparent 1.5px);
}
@media (prefers-reduced-motion: no-preference) {
  .drape-grid-pattern[data-pan] > span {
    animation: drape-grid-pattern var(--grid-pan, 6s) linear infinite;
  }
}
}
`;

interface GridPatternProps {
  variant?: "lines" | "dots";
  /** Size of one cell in px. */
  cell?: number;
  /** Line or dot colour. Defaults to the foreground at low strength. */
  color?: string;
  /** How far the grid reaches before fading, e.g. "70%". "200%" for no fade. */
  fade?: string;
  /** Drift diagonally by one cell per cycle. Pass a duration such as "6s", or true. */
  pan?: boolean | string;
  className?: string;
}

export function GridPattern({
  variant = "lines",
  cell = 32,
  color = "color-mix(in oklab, var(--foreground) 10%, transparent)",
  fade,
  pan = false,
  className = "",
}: GridPatternProps) {
  const style = {
    "--grid-cell": `${cell}px`,
    "--grid-color": color,
    ...(fade ? { "--grid-fade": fade } : {}),
    ...(typeof pan === "string" ? { "--grid-pan": pan } : {}),
  } as CSSProperties;

  return (
    <div
      aria-hidden
      data-variant={variant}
      data-pan={pan ? "" : undefined}
      className={`drape-grid-pattern pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
      style={style}
    >
      <style href="drapeui-grid-pattern" precedence="drapeui">
        {css}
      </style>
      <span />
    </div>
  );
}
