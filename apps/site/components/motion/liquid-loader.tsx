import type { CSSProperties, ReactNode } from "react";

/**
 * A rounded tile that fills with liquid as the value rises. The surface is a wave that slides
 * sideways forever (two periods of one SVG path, moved by exactly one period, so it never
 * jumps); the level glides to each new value. The label is drawn twice, once in the ink
 * colour and once in the liquid's text colour clipped to the liquid, so it reads on both.
 * Transform and clip-path only. With reduced motion the wave holds still and the level
 * still moves, without easing flourish.
 */
const css = `
@keyframes drape-liquid-wave { to { transform: translateX(-50%); } }
.drape-liquid { position: relative; display: inline-grid; place-items: center; overflow: hidden; isolation: isolate; flex: none;
  width: var(--liquid-size, 96px); height: var(--liquid-size, 96px); border-radius: var(--liquid-radius, 28%);
  border: 1.5px solid color-mix(in oklab, var(--liquid, currentColor) 35%, transparent); background: var(--card, transparent); }
.drape-liquid__body { position: absolute; inset: 0; transform: translateY(calc(100% - var(--level) * 1%));
  transition: transform 700ms var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-liquid__body::after { content: ""; position: absolute; inset: 5px 0 0; background: var(--liquid, currentColor); }
.drape-liquid__wave { position: absolute; left: 0; top: 0; width: 200%; height: 6px; color: var(--liquid, currentColor);
  animation: drape-liquid-wave var(--liquid-dur, 1.6s) linear infinite; }
.drape-liquid__wave + .drape-liquid__wave { opacity: 0.4; top: -2px; animation-duration: calc(var(--liquid-dur, 1.6s) * 1.7); animation-direction: reverse; }
.drape-liquid__label { position: relative; z-index: 1; font-variant-numeric: tabular-nums; font-weight: 600; color: var(--liquid-ink, var(--foreground, #111)); }
.drape-liquid__label--in { position: absolute; inset: 0; display: grid; place-items: center; z-index: 2; color: var(--liquid-on, #fff);
  clip-path: inset(calc(100% - var(--level) * 1% + 4px) 0 0 0); transition: clip-path 700ms var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
@media (prefers-reduced-motion: reduce) {
  .drape-liquid__wave { animation: none; }
  .drape-liquid__body, .drape-liquid__label--in { transition-duration: 200ms; transition-timing-function: linear; }
}
`;

function Wave() {
  return (
    <svg className="drape-liquid__wave" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden>
      <path d="M0 3 Q12.5 0 25 3 T50 3 T75 3 T100 3 V6 H0 Z" fill="currentColor" />
    </svg>
  );
}

export function LiquidFill({
  value,
  size = 96,
  label,
  children,
  className = "",
  style,
}: {
  /** 0 to 100. */
  value: number;
  size?: number;
  /** Accessible name, e.g. "Backup". */
  label?: string;
  /** Shown in the middle; defaults to the percentage. */
  children?: ReactNode;
  className?: string;
  /** Set --liquid (fill), --liquid-on (text on fill) and --liquid-ink (text above it). */
  style?: CSSProperties;
}) {
  const v = Math.max(0, Math.min(100, value));
  const text = children ?? `${Math.round(v)}%`;
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`drape-liquid ${className}`}
      style={{ "--liquid-size": `${size}px`, "--level": v, ...style } as CSSProperties}
    >
      <style href="drapeui-liquid-loader" precedence="drapeui">
        {css}
      </style>
      <span className="drape-liquid__body" aria-hidden>
        <Wave />
        <Wave />
      </span>
      <span className="drape-liquid__label">{text}</span>
      <span className="drape-liquid__label drape-liquid__label--in" aria-hidden>
        {text}
      </span>
    </span>
  );
}
