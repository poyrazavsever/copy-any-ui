import type { ReactNode } from "react";

/**
 * Progress as a line across a whole panel: the part that's done ripples like a sound wave,
 * the part still to come is a flat, faint thread, and a dot rides the point where they meet.
 * The panel behind tints a shade as the line moves. Pause it and the wave calms to a flat
 * line where it stands. Put the big number and controls in `children`. Pure CSS.
 */
const css = `
.drape-wave { position: relative; isolation: isolate; overflow: hidden; --p: 0; }
.drape-wave__tint { position: absolute; inset: 0; z-index: -1; background: var(--wave-tint, color-mix(in oklab, black 14%, transparent));
  transform-origin: 0 50%; transform: scaleX(var(--p));
  transition: transform calc(var(--dui-duration-slow, 360ms) * 1.4) var(--dui-ease-out, ease-out); }
.drape-wave__rail { position: absolute; left: 0; right: 0; top: var(--wave-y, 50%); height: 36px; translate: 0 -50%; pointer-events: none; }
.drape-wave__flat { position: absolute; left: 0; right: 0; top: 50%; height: 1.5px; translate: 0 -50%; background: currentColor; opacity: 0.28; }
.drape-wave__done { position: absolute; inset: 0; overflow: hidden;
  clip-path: inset(0 calc((1 - var(--p)) * 100%) 0 0);
  transition: clip-path calc(var(--dui-duration-slow, 360ms) * 1.4) var(--dui-ease-out, ease-out); }
.drape-wave__done svg { position: absolute; left: 0; top: 0; width: 200%; height: 100%; color: inherit;
  animation: drape-wave-run 1.6s linear infinite;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-wave__done path { transition: transform calc(var(--dui-duration-slow, 360ms) * 1.4) var(--dui-ease-spring, ease-out); transform-origin: 50% 50%; transform-box: fill-box; }
.drape-wave[data-paused] .drape-wave__done svg { animation-play-state: paused; }
.drape-wave[data-paused] .drape-wave__done path, .drape-wave[data-flat] .drape-wave__done path { transform: scaleY(0.08); }
@keyframes drape-wave-run { to { translate: -50% 0; } }
.drape-wave__dot { position: absolute; inset: 0; transform: translateX(calc(var(--p) * 100%));
  transition: transform calc(var(--dui-duration-slow, 360ms) * 1.4) var(--dui-ease-out, ease-out); }
.drape-wave__dot::before { content: ""; position: absolute; left: -6px; top: 50%; width: 12px; height: 12px; translate: 0 -50%;
  border-radius: 999px; background: currentColor; box-shadow: 0 0 0 5px color-mix(in oklab, currentColor 22%, transparent); }
@media (prefers-reduced-motion: reduce) {
  .drape-wave__done svg { animation: none; }
  .drape-wave__tint, .drape-wave__done, .drape-wave__dot { transition-duration: 1ms; }
}
`;

// One period every 40 units, two screens wide; integers only, so server and client agree.
const PATH = `M0 18 ${Array.from({ length: 40 }, () => "q10 -14 20 0 t20 0").join(" ")}`;

interface WaveFillProps {
  /** 0–1. */
  value: number;
  /** Name for the progress bar screen readers hear. */
  label: string;
  /** Freezes the wave flat where it stands. */
  paused?: boolean;
  /** Flatten the wave (for example once it's finished). */
  flat?: boolean;
  className?: string;
  children?: ReactNode;
}

export function WaveFill({ value, label, paused, flat, className = "", children }: WaveFillProps) {
  const v = Math.min(1, Math.max(0, value));
  return (
    <div
      className={`drape-wave ${className}`}
      data-paused={paused ? "" : undefined}
      data-flat={flat ? "" : undefined}
      style={{ "--p": v } as React.CSSProperties}
    >
      <style href="drapeui-wave-fill" precedence="drapeui">
        {css}
      </style>
      <span
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(v * 100)}
        className="sr-only"
      />
      <span aria-hidden className="drape-wave__tint" />
      <span aria-hidden className="drape-wave__rail">
        <span className="drape-wave__flat" />
        <span className="drape-wave__done">
          <svg aria-hidden viewBox="0 0 1600 36" preserveAspectRatio="none" fill="none">
            <path
              d={PATH}
              stroke="currentColor"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </span>
        <span className="drape-wave__dot" />
      </span>
      {children}
    </div>
  );
}
