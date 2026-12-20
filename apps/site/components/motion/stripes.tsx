import type { CSSProperties } from "react";

/**
 * Thin diagonal stripes, or cross-hatching, sliding slowly sideways behind a section, like
 * a barber's pole seen flat or a "work in progress" sign. Only `transform` moves: an
 * oversized striped layer slides by exactly one stripe period and loops without a seam.
 * The middle is cleared under a mask so the text on top stays readable. Pure CSS. With
 * reduced motion the stripes hold still.
 */
const css = `
@keyframes drape-stripes { to { transform: translate3d(var(--st-period), 0, 0); } }
.drape-stripes { -webkit-mask-image: radial-gradient(ellipse 62% 58% at 50% 50%, transparent 35%, #000 95%);
  mask-image: radial-gradient(ellipse 62% 58% at 50% 50%, transparent 35%, #000 95%); }
.drape-stripes > span { position: absolute; top: 0; bottom: 0; left: calc(var(--st-period) * -1); right: 0;
  background-image: repeating-linear-gradient(45deg, var(--st-color) 0 var(--st-line), transparent var(--st-line) var(--st-gap));
  animation: drape-stripes var(--st-speed, 4s) linear infinite; will-change: transform; }
.drape-stripes[data-hatch] > span { background-image:
  repeating-linear-gradient(45deg, var(--st-color) 0 var(--st-line), transparent var(--st-line) var(--st-gap)),
  repeating-linear-gradient(-45deg, var(--st-color) 0 var(--st-line), transparent var(--st-line) var(--st-gap)); }
@media (prefers-reduced-motion: reduce) { .drape-stripes > span { animation: none; } }
`;

interface StripesProps {
  /** Stripe colour. Defaults to the foreground at low strength. */
  color?: string;
  /** Distance from one stripe to the next, across the stripes, in px. */
  gap?: number;
  /** Stripe thickness in px. */
  line?: number;
  /** Time to slide one stripe along, e.g. "4s". */
  speed?: string;
  /** Cross the stripes both ways. */
  hatch?: boolean;
  className?: string;
}

export function Stripes({
  color = "color-mix(in oklab, var(--foreground) 12%, transparent)",
  gap = 14,
  line = 1.5,
  speed,
  hatch = false,
  className = "",
}: StripesProps) {
  // Measured along the x axis, a 45° stripe repeats every gap × √2.
  const period = Math.round(gap * Math.SQRT2 * 100) / 100;
  const style = {
    "--st-color": color,
    "--st-gap": `${gap}px`,
    "--st-line": `${line}px`,
    "--st-period": `${period}px`,
    ...(speed ? { "--st-speed": speed } : {}),
  } as CSSProperties;
  return (
    <div
      aria-hidden
      data-hatch={hatch ? "" : undefined}
      className={`drape-stripes pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
      style={style}
    >
      <style href="drapeui-stripes" precedence="drapeui">
        {css}
      </style>
      <span />
    </div>
  );
}
