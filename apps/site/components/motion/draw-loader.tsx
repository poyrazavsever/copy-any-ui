import type { CSSProperties } from "react";

/**
 * A line that draws itself in a loop. `chase`: a short stroke runs along a faint copy of the
 * path, round and round. `draw`: the whole path draws in, holds, then erases from its start,
 * like a pen lifting off. Shapes: an infinity loop, a heartbeat line and a handwritten
 * squiggle. One SVG path with `pathLength="100"`, so the dash numbers are the same for every
 * shape. With reduced motion the path stays drawn and fades softly.
 */
const css = `
@keyframes drape-draw-chase { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
@keyframes drape-draw-pen { 0% { stroke-dashoffset: 100; } 45%, 55% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -100; } }
@keyframes drape-draw-calm { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
.drape-draw { display: inline-block; overflow: visible; color: inherit; flex: none; }
.drape-draw path { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
.drape-draw__track { opacity: 0.14; }
.drape-draw[data-mode="chase"] .drape-draw__line { stroke-dasharray: 28 72; animation: drape-draw-chase var(--draw-dur, 1.6s) linear infinite; }
.drape-draw[data-mode="draw"] .drape-draw__line { stroke-dasharray: 100 100; animation: drape-draw-pen var(--draw-dur, 2.4s) var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)) infinite; }
@media (prefers-reduced-motion: reduce) {
  .drape-draw .drape-draw__line { stroke-dasharray: none; animation: drape-draw-calm 2.4s ease-in-out infinite; }
}
`;

export type DrawShape = "infinity" | "heartbeat" | "squiggle";

const SHAPES: Record<DrawShape, { box: string; d: string }> = {
  infinity: {
    box: "0 0 48 24",
    d: "M24 12 C30 3 43 3 43 12 C43 21 30 21 24 12 C18 3 5 3 5 12 C5 21 18 21 24 12 Z",
  },
  heartbeat: { box: "0 0 64 24", d: "M2 13 H18 L22 5 L28 21 L33 8 L36 13 H62" },
  squiggle: {
    box: "0 0 64 24",
    d: "M4 16 C10 4 14 4 16 12 S22 20 26 10 S34 2 36 12 S44 20 48 10 S56 4 60 14",
  },
};

export function DrawLoader({
  shape = "infinity",
  mode = "chase",
  width = 72,
  stroke = 2.5,
  duration,
  label,
  className = "",
}: {
  shape?: DrawShape;
  mode?: "chase" | "draw";
  /** Width in px; height follows the shape. */
  width?: number;
  stroke?: number;
  /** Seconds per loop. */
  duration?: number;
  label?: string;
  className?: string;
}) {
  const { box, d } = SHAPES[shape];
  const [, , w, h] = box.split(" ").map(Number);
  return (
    <span
      className="inline-flex"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <style href="drapeui-draw-loader" precedence="drapeui">
        {css}
      </style>
      <svg
        viewBox={box}
        width={width}
        height={Math.round((width * h) / w)}
        className={`drape-draw ${className}`}
        data-mode={mode}
        style={duration ? ({ "--draw-dur": `${duration}s` } as CSSProperties) : undefined}
        aria-hidden="true"
      >
        <path className="drape-draw__track" d={d} strokeWidth={stroke} pathLength={100} />
        <path className="drape-draw__line" d={d} strokeWidth={stroke} pathLength={100} />
      </svg>
    </span>
  );
}
