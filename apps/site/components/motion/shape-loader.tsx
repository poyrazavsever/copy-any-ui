import type { CSSProperties } from "react";

/**
 * Two small shape loaders.
 *
 * `BarLoader`: vertical bars. `equalizer` gives each bar its own length and tempo, so it
 * looks like music and never lines up; `wave` runs one even pulse along the row. Pass
 * `paused` and the bars freeze where they are. `MorphLoader`: one tile that turns and
 * changes shape, square to circle to pill and back, by animating `clip-path: inset(… round …)`
 * with `rotate`, so nothing is re-laid out.
 *
 * With reduced motion the bars hold at mixed heights and fade, and the tile stays a
 * square that fades.
 */
const css = `
@keyframes drape-bar-eq { 0%, 100% { transform: scaleY(var(--lo)); } 50% { transform: scaleY(var(--hi)); } }
@keyframes drape-bar-wave { 0%, 60%, 100% { transform: scaleY(0.3); } 30% { transform: scaleY(1); } }
@keyframes drape-shape-calm { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
@keyframes drape-morph {
  0% { transform: rotate(0deg); clip-path: inset(0 round 12%); }
  25% { transform: rotate(90deg); clip-path: inset(0 round 50%); }
  50% { transform: rotate(180deg); clip-path: inset(28% 0 round 50%); }
  75% { transform: rotate(270deg); clip-path: inset(10% round 30%); }
  100% { transform: rotate(360deg); clip-path: inset(0 round 12%); }
}
.drape-bars { display: inline-flex; align-items: flex-end; gap: var(--bar-gap, 3px); height: var(--bar-h, 20px); flex: none; }
.drape-bars[data-v="wave"] { align-items: center; }
.drape-bars > i { display: block; width: var(--bar-w, 3px); height: 100%; border-radius: 99px; background: currentColor;
  transform-origin: 50% 100%; transform: scaleY(var(--rest, 0.5)); }
.drape-bars[data-v="wave"] > i { transform-origin: 50% 50%; }
.drape-bars[data-v="equalizer"] > i { animation: drape-bar-eq var(--d) ease-in-out infinite; animation-delay: var(--delay); }
.drape-bars[data-v="wave"] > i { animation: drape-bar-wave 1s var(--dui-ease-in-out, ease-in-out) infinite; animation-delay: calc(var(--i) * 90ms); }
.drape-bars[data-paused] > i { animation-play-state: paused; }
.drape-morph { display: inline-block; width: var(--morph-size, 40px); height: var(--morph-size, 40px); background: currentColor; flex: none;
  clip-path: inset(0 round 12%); animation: drape-morph var(--morph-dur, 2.8s) var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)) infinite; }
.drape-morph[data-paused] { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .drape-bars > i, .drape-bars[data-v] > i { animation: drape-shape-calm 2.4s ease-in-out infinite; }
  .drape-morph { animation: drape-shape-calm 2.4s ease-in-out infinite; }
}
`;

const Style = () => (
  <style href="drapeui-shape-loader" precedence="drapeui">
    {css}
  </style>
);

/** Fixed per-bar ranges and tempos, so server and client agree. */
const EQ = [
  { lo: 0.25, hi: 0.9, d: 0.82, delay: -0.3, rest: 0.5 },
  { lo: 0.4, hi: 1, d: 0.64, delay: -0.1, rest: 0.85 },
  { lo: 0.2, hi: 0.7, d: 0.94, delay: -0.5, rest: 0.35 },
  { lo: 0.35, hi: 0.95, d: 0.71, delay: -0.2, rest: 0.7 },
  { lo: 0.15, hi: 0.6, d: 1.02, delay: -0.65, rest: 0.3 },
  { lo: 0.3, hi: 0.85, d: 0.77, delay: -0.4, rest: 0.6 },
];

export function BarLoader({
  variant = "equalizer",
  bars = 4,
  height = 20,
  paused,
  label,
  className = "",
}: {
  variant?: "equalizer" | "wave";
  bars?: number;
  height?: number;
  paused?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <span
      {...(label ? { role: "status", "aria-label": label } : { "aria-hidden": true })}
      className={`drape-bars ${className}`}
      data-v={variant}
      data-paused={paused || undefined}
      style={{ "--bar-h": `${height}px` } as CSSProperties}
    >
      <Style />
      {Array.from({ length: bars }, (_, i) => {
        const e = EQ[i % EQ.length];
        return (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of bars.
            key={i}
            style={
              {
                "--i": i,
                "--lo": e.lo,
                "--hi": e.hi,
                "--d": `${e.d}s`,
                "--delay": `${e.delay}s`,
                "--rest": variant === "wave" ? 0.3 : e.rest,
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

export function MorphLoader({
  size = 40,
  duration,
  paused,
  label,
  className = "",
}: {
  size?: number;
  duration?: number;
  paused?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <span
      {...(label ? { role: "status", "aria-label": label } : { "aria-hidden": true })}
      className={`drape-morph ${className}`}
      data-paused={paused || undefined}
      style={
        {
          "--morph-size": `${size}px`,
          ...(duration ? { "--morph-dur": `${duration}s` } : {}),
        } as CSSProperties
      }
    >
      <Style />
    </span>
  );
}
