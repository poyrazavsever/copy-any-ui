import type { ReactNode } from "react";

/**
 * One or more progress rings, nested like an activity tracker. Each ring draws itself in
 * from empty when it appears, the outer one first, and afterwards glides to every new value
 * it's given. Put anything in the middle: a count, a percentage, an icon. Screen readers
 * get each ring as its own progress bar. Pure CSS, works in server components.
 */
const css = `
.drape-rings { position: relative; display: inline-grid; place-items: center; width: var(--rings-size, 10rem); aspect-ratio: 1; }
.drape-rings > svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); overflow: visible; }
.drape-rings circle { fill: none; stroke-linecap: round; }
.drape-rings .track { stroke: var(--ring, currentColor); opacity: 0.16; }
.drape-rings .fill { stroke: var(--ring, currentColor); stroke-dasharray: 100; stroke-dashoffset: var(--off);
  transition: stroke-dashoffset calc(var(--dui-duration-slow, 360ms) * 2.2) var(--dui-ease-out, ease-out);
  animation: drape-rings-in calc(var(--dui-duration-slow, 360ms) * 3) var(--dui-ease-out, ease-out) backwards;
  animation-delay: calc(var(--i) * var(--dui-stagger, 40ms) * 3); }
/* An empty ring would still show its round cap as a dot; hide it at zero. */
.drape-rings .fill[data-empty] { opacity: 0; }
@keyframes drape-rings-in { from { stroke-dashoffset: 100; } }
.drape-rings-center { position: relative; display: grid; place-items: center; text-align: center; }
@media (prefers-reduced-motion: reduce) {
  .drape-rings .fill { animation: none; transition-duration: 1ms; }
}
`;

export interface Ring {
  /** 0–1. */
  value: number;
  /** Any CSS colour. */
  color?: string;
  label: string;
}

interface RingMeterProps {
  rings: Ring[];
  /** Stroke width in viewBox units (the box is 100 wide). */
  thickness?: number;
  /** Space between rings, in the same units. */
  gap?: number;
  /** CSS size of the whole meter, e.g. "9rem". */
  size?: string;
  children?: ReactNode;
  className?: string;
}

export function RingMeter({
  rings,
  thickness = 8,
  gap = 3,
  size,
  children,
  className = "",
}: RingMeterProps) {
  return (
    <div
      className={`drape-rings ${className}`}
      style={size ? ({ "--rings-size": size } as React.CSSProperties) : undefined}
    >
      <style href="drapeui-ring-meter" precedence="drapeui">
        {css}
      </style>
      <svg aria-hidden viewBox="0 0 100 100">
        {rings.map((ring, i) => {
          const r = 50 - thickness / 2 - i * (thickness + gap);
          const v = Math.min(1, Math.max(0, ring.value));
          return (
            <g
              key={ring.label}
              style={
                {
                  "--ring": ring.color ?? "var(--primary)",
                  "--off": Math.round((1 - v) * 10000) / 100,
                  "--i": i,
                } as React.CSSProperties
              }
            >
              <circle className="track" cx="50" cy="50" r={r} strokeWidth={thickness} />
              <circle
                className="fill"
                cx="50"
                cy="50"
                r={r}
                strokeWidth={thickness}
                pathLength={100}
                data-empty={v === 0 ? "" : undefined}
              />
            </g>
          );
        })}
      </svg>
      {rings.map((ring) => (
        <span
          key={ring.label}
          role="progressbar"
          aria-label={ring.label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(Math.min(1, Math.max(0, ring.value)) * 100)}
          className="sr-only"
        />
      ))}
      {children && <div className="drape-rings-center">{children}</div>}
    </div>
  );
}
