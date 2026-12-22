/**
 * A progress bar that moves smoothly between the values it's given, so jumpy updates (an
 * upload reporting every few hundred kilobytes) read as steady progress. Without a value it
 * becomes indeterminate: a short band slides across, saying "working" without a promise.
 * A real `progressbar` with a name and value. Works in server components.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-progress { position: relative; height: var(--progress-height, 6px); border-radius: 999px; overflow: hidden;
  background: color-mix(in oklab, var(--foreground, #000) 10%, transparent); }
.drape-progress__fill { position: absolute; inset: 0; border-radius: inherit; transform-origin: 0 50%;
  background: var(--progress-color, var(--primary, currentColor));
  transform: scaleX(var(--value, 0)); transition: transform var(--dui-duration-slow, 300ms) var(--dui-ease-out, ease-out); }
.drape-progress[data-indeterminate] .drape-progress__fill { width: 35%; transform: none; transition: none;
  animation: drape-progress-slide 1.2s var(--dui-ease-in-out, ease-in-out) infinite; }
@keyframes drape-progress-slide { from { translate: -100% 0; } to { translate: 290% 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-progress__fill { transition: none; }
  .drape-progress[data-indeterminate] .drape-progress__fill { width: 100%; animation: drape-progress-pulse 1.6s ease-in-out infinite; }
  @keyframes drape-progress-pulse { 50% { opacity: 0.45; } }
}
}
`;

interface ProgressBarProps {
  /** 0–1, or undefined while the amount isn't known. */
  value?: number;
  label: string;
  className?: string;
}

export function ProgressBar({ value, label, className = "" }: ProgressBarProps) {
  const known = typeof value === "number";
  const v = known ? Math.min(1, Math.max(0, value)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={known ? 0 : undefined}
      aria-valuemax={known ? 100 : undefined}
      aria-valuenow={known ? Math.round(v * 100) : undefined}
      data-indeterminate={known ? undefined : ""}
      className={`drape-progress ${className}`}
      style={{ "--value": v } as React.CSSProperties}
    >
      <style href="drapeui-progress-bar" precedence="drapeui">
        {css}
      </style>
      <span className="drape-progress__fill" />
    </div>
  );
}
