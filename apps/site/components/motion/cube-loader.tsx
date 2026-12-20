import type { CSSProperties } from "react";

/**
 * An isometric box that builds itself and comes apart, over and over: the left face slides
 * up into place, then the right, then the lid drops on; it holds for a beat, and the faces
 * leave in the same order. Three SVG polygons sharing one keyframe, each with its own start
 * offset and delay; only transform and opacity move. Faces are shades of `currentColor`.
 * `still` shows the built box at rest. With reduced motion the box stays built and breathes.
 */
const css = `
@keyframes drape-cube-face {
  0% { opacity: 0; transform: translate(var(--fx), var(--fy)); }
  16%, 62% { opacity: 1; transform: translate(0, 0); }
  80%, 100% { opacity: 0; transform: translate(calc(var(--fx) * -0.6), calc(var(--fy) * -0.6)); }
}
@keyframes drape-cube-calm { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
.drape-cube { display: inline-block; overflow: visible; color: inherit; flex: none; }
.drape-cube polygon { stroke: currentColor; stroke-width: 1; stroke-linejoin: round;
  animation: drape-cube-face var(--cube-dur, 2.6s) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)) infinite both;
  animation-delay: var(--delay); }
.drape-cube[data-paused] polygon { animation-play-state: paused; }
.drape-cube[data-still] polygon { animation: none; }
@media (prefers-reduced-motion: reduce) {
  .drape-cube polygon { animation: drape-cube-calm 2.6s ease-in-out infinite; }
}
`;

const FACES = [
  { points: "2,13 20,23 20,44 2,34", fill: 0.55, fx: "-6px", fy: "8px", delay: "0s" },
  { points: "38,13 20,23 20,44 38,34", fill: 0.3, fx: "6px", fy: "8px", delay: "0.16s" },
  { points: "20,2 38,13 20,23 2,13", fill: 0.9, fx: "0px", fy: "-10px", delay: "0.32s" },
];

export function CubeLoader({
  size = 64,
  duration,
  paused,
  still,
  label,
  className = "",
}: {
  /** Width in px. */
  size?: number;
  duration?: number;
  paused?: boolean;
  /** Show the finished box without motion. */
  still?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <span
      className="inline-flex"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <style href="drapeui-cube-loader" precedence="drapeui">
        {css}
      </style>
      <svg
        viewBox="0 0 40 46"
        width={size}
        height={Math.round((size * 46) / 40)}
        className={`drape-cube ${className}`}
        data-paused={paused || undefined}
        data-still={still || undefined}
        style={duration ? ({ "--cube-dur": `${duration}s` } as CSSProperties) : undefined}
        aria-hidden="true"
      >
        {FACES.map((f) => (
          <polygon
            key={f.points}
            points={f.points}
            fill="currentColor"
            fillOpacity={f.fill}
            style={{ "--fx": f.fx, "--fy": f.fy, "--delay": f.delay } as CSSProperties}
          />
        ))}
      </svg>
    </span>
  );
}
