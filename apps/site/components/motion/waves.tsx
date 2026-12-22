import type { CSSProperties } from "react";

/**
 * Three soft waves rolling slowly along the bottom of a section, each layer at its own
 * speed and colour strength, so the water seems to have depth. Each wave is twice as wide
 * as the section and repeats halfway, so sliding it by half loops without a seam. Only
 * transforms move. Works in server components.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-wave { to { transform: translateX(-50%); } }
.drape-waves { position: absolute; inset: auto 0 0 0; height: var(--wave-height, 9rem); z-index: -1; overflow: hidden; pointer-events: none; }
.drape-waves svg { position: absolute; bottom: 0; left: 0; width: 200%; height: 100%;
  animation: drape-wave var(--wave-period, 14s) linear infinite; }
.drape-waves svg:nth-child(2) { animation-duration: calc(var(--wave-period, 14s) * 1.6); animation-direction: reverse; height: 85%; }
.drape-waves svg:nth-child(3) { animation-duration: calc(var(--wave-period, 14s) * 0.75); height: 65%; }
.drape-waves path { fill: var(--wave-color, var(--primary, currentColor)); }
@media (prefers-reduced-motion: reduce) {
  .drape-waves svg { animation: none; }
}
}
`;

/** One wavelength repeated twice across 0–2400, so a shift of 1200 (half) looks the same. */
const WAVE =
  "M0 60 C 200 20, 400 20, 600 60 S 1000 100, 1200 60 S 1600 20, 1800 60 S 2200 100, 2400 60 V 120 H 0 Z";

interface WavesProps {
  /** Wave colour; the layers use it at different strengths. Defaults to the theme's primary. */
  color?: string;
  /** Seconds for the front wave to travel one wavelength. */
  period?: string;
  className?: string;
}

export function Waves({ color, period, className = "" }: WavesProps) {
  const style = {
    ...(color ? { "--wave-color": color } : {}),
    ...(period ? { "--wave-period": period } : {}),
  } as CSSProperties;
  return (
    <div aria-hidden className={`drape-waves ${className}`} style={style}>
      <style href="drapeui-waves" precedence="drapeui">
        {css}
      </style>
      {[0.18, 0.3, 0.55].map((alpha) => (
        <svg key={alpha} aria-hidden viewBox="0 0 2400 120" preserveAspectRatio="none">
          <path d={WAVE} opacity={alpha} />
        </svg>
      ))}
    </div>
  );
}
