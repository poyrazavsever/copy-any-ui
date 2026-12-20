import type { CSSProperties, ReactNode } from "react";

/**
 * Three round loaders.
 *
 * `CometRing`: a ring whose arc fades out behind a round head, spinning; put a percentage or
 * an icon in the middle. `ProgressCheck`: a ring that fills to the value given, then, when
 * `done`, the ring gives way to a filled disc that pops in and a tick that draws itself.
 * `TickRing`: a clock-face of short ticks; a bright band sweeps round it while it works,
 * or, given `progress`, the ticks light up to that point.
 *
 * Spin and sweep are transform and opacity; the fill is a stroke-dashoffset transition on
 * one SVG circle. With reduced motion the comet stops and pulses, the sweep lights every
 * tick softly, and the tick appears without drawing.
 */
const css = `
@keyframes drape-ring-spin { to { transform: rotate(1turn); } }
@keyframes drape-ring-calm { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
@keyframes drape-tick { 0% { opacity: 1; } 40%, 100% { opacity: var(--tick-dim, 0.18); } }
.drape-comet { position: relative; display: inline-grid; place-items: center; width: var(--ring-size, 56px); height: var(--ring-size, 56px); flex: none; }
.drape-comet::before { content: ""; position: absolute; inset: 0; border-radius: 999px; border: var(--ring-w, 4px) solid color-mix(in oklab, currentColor 12%, transparent); }
.drape-comet__arc { position: absolute; inset: 0; border-radius: 999px;
  background: conic-gradient(from 0turn, transparent 0turn 0.3turn, currentColor 1turn);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - var(--ring-w, 4px)), #000 calc(100% - var(--ring-w, 4px) + 0.5px));
  mask: radial-gradient(farthest-side, transparent calc(100% - var(--ring-w, 4px)), #000 calc(100% - var(--ring-w, 4px) + 0.5px));
  animation: drape-ring-spin var(--ring-dur, 0.9s) linear infinite; }
.drape-comet__head { position: absolute; inset: 0; animation: drape-ring-spin var(--ring-dur, 0.9s) linear infinite; }
.drape-comet__head::after { content: ""; position: absolute; top: 0; left: calc(50% - var(--ring-w, 4px) / 2); width: var(--ring-w, 4px); height: var(--ring-w, 4px); border-radius: 999px; background: currentColor; }
.drape-comet__label { position: relative; font-variant-numeric: tabular-nums; }

.drape-check { position: relative; display: inline-grid; place-items: center; width: var(--ring-size, 64px); height: var(--ring-size, 64px); flex: none; }
.drape-check > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.drape-check__track, .drape-check__bar { fill: none; stroke: currentColor; stroke-width: 3.5; transition: opacity var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out); }
.drape-check__track { opacity: 0.14; }
.drape-check__bar { stroke-linecap: round; stroke-dasharray: 100; transform: rotate(-90deg); transform-origin: 24px 24px;
  transition: stroke-dashoffset 600ms var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)), opacity var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out); }
.drape-check__disc { fill: currentColor; transform: scale(0); transform-origin: 24px 24px;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)); }
.drape-check__tick { fill: none; stroke: var(--check-ink, var(--primary-foreground, #fff)); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 100; stroke-dashoffset: 100; transition: stroke-dashoffset 380ms var(--dui-ease-out, ease-out); }
.drape-check__label { position: relative; font-variant-numeric: tabular-nums; transition: opacity var(--dui-duration-fast, 150ms) ease-out, transform var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out); }
.drape-check[data-done] .drape-check__track, .drape-check[data-done] .drape-check__bar { opacity: 0; }
.drape-check[data-done] .drape-check__disc { transform: scale(1); }
.drape-check[data-done] .drape-check__tick { stroke-dashoffset: 0; transition-delay: 160ms; }
.drape-check[data-done] .drape-check__label { opacity: 0; transform: scale(0.6); }

.drape-ticks { position: relative; display: inline-grid; place-items: center; width: var(--ring-size, 96px); height: var(--ring-size, 96px); flex: none; }
.drape-ticks > i { position: absolute; left: calc(50% - 1px); top: 0; width: 2px; height: var(--tick-h, 7px); border-radius: 2px; background: currentColor;
  transform-origin: 1px calc(var(--ring-size, 96px) / 2); transform: rotate(var(--r)); opacity: var(--tick-dim, 0.18);
  transition: opacity var(--dui-duration-base, 220ms) ease-out; }
.drape-ticks:not([data-progress]) > i { animation: drape-tick var(--ring-dur, 1.6s) linear infinite; animation-delay: calc(var(--f) * var(--ring-dur, 1.6s) - var(--ring-dur, 1.6s)); }
.drape-ticks > i[data-on] { opacity: 1; }
.drape-ticks__label { position: relative; font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  .drape-comet__arc, .drape-comet__head { animation: drape-ring-calm 2.4s ease-in-out infinite; }
  .drape-check__tick, .drape-check__bar, .drape-check__disc { transition-duration: 0ms; }
  .drape-ticks:not([data-progress]) > i { animation: drape-ring-calm 2.4s ease-in-out infinite; }
}
`;

const Style = () => (
  <style href="drapeui-ring-loader" precedence="drapeui">
    {css}
  </style>
);

const a11y = (label?: string) =>
  label ? { role: "status", "aria-label": label } : { "aria-hidden": true };

export function CometRing({
  size = 56,
  width = 4,
  duration,
  label,
  children,
  className = "",
}: {
  size?: number;
  /** Stroke width in px. */
  width?: number;
  /** Seconds per turn. */
  duration?: number;
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span
      {...a11y(label)}
      className={`drape-comet ${className}`}
      style={
        {
          "--ring-size": `${size}px`,
          "--ring-w": `${width}px`,
          ...(duration ? { "--ring-dur": `${duration}s` } : {}),
        } as CSSProperties
      }
    >
      <Style />
      <span className="drape-comet__arc" />
      <span className="drape-comet__head" />
      {children != null && <span className="drape-comet__label">{children}</span>}
    </span>
  );
}

export function ProgressCheck({
  value,
  done = false,
  size = 64,
  label,
  children,
  className = "",
}: {
  /** 0 to 100. */
  value: number;
  done?: boolean;
  size?: number;
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <span
      {...(label
        ? { role: "progressbar", "aria-label": label, "aria-valuenow": Math.round(v) }
        : { "aria-hidden": true })}
      className={`drape-check ${className}`}
      data-done={done || undefined}
      style={{ "--ring-size": `${size}px` } as CSSProperties}
    >
      <Style />
      <svg viewBox="0 0 48 48" aria-hidden>
        <circle className="drape-check__track" cx="24" cy="24" r="21" />
        <circle
          className="drape-check__bar"
          cx="24"
          cy="24"
          r="21"
          pathLength={100}
          style={{ strokeDashoffset: 100 - v }}
        />
        <circle className="drape-check__disc" cx="24" cy="24" r="23" />
        <path className="drape-check__tick" d="M15 24.5 L21.5 31 L33.5 18" pathLength={100} />
      </svg>
      {children != null && <span className="drape-check__label">{children}</span>}
    </span>
  );
}

export function TickRing({
  ticks = 48,
  size = 96,
  progress,
  duration,
  label,
  children,
  className = "",
}: {
  ticks?: number;
  size?: number;
  /** 0 to 1. Without it a band sweeps round. */
  progress?: number;
  duration?: number;
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  const lit = progress == null ? -1 : Math.round(progress * ticks);
  return (
    <span
      {...a11y(label)}
      className={`drape-ticks ${className}`}
      data-progress={progress == null ? undefined : ""}
      style={
        {
          "--ring-size": `${size}px`,
          ...(duration ? { "--ring-dur": `${duration}s` } : {}),
        } as CSSProperties
      }
    >
      <Style />
      {Array.from({ length: ticks }, (_, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed dial.
          key={i}
          data-on={i < lit || undefined}
          style={
            {
              "--r": `${Math.round((360 / ticks) * i * 100) / 100}deg`,
              "--f": Math.round((i / ticks) * 1000) / 1000,
            } as CSSProperties
          }
        />
      ))}
      {children != null && <span className="drape-ticks__label">{children}</span>}
    </span>
  );
}
