/**
 * Progress drawn as a row of short dashes that light one at a time, like a transfer meter.
 * Each dash pops up from a sliver as it turns on, and the next one to come blinks softly so
 * the bar looks alive even between updates. A real `progressbar`. Pure CSS, works in
 * server components.
 */
const css = `
.drape-seg { display: grid; grid-template-columns: repeat(var(--count), minmax(0, 1fr)); gap: var(--seg-gap, 3px); height: var(--seg-height, 1.25rem); }
.drape-seg > i { position: relative; border-radius: 2px; overflow: hidden;
  background: color-mix(in oklab, var(--foreground, #000) 10%, transparent); }
.drape-seg > i::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--seg-color, var(--primary));
  transform: scaleY(0.2); opacity: 0;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, ease-out), opacity var(--dui-duration-fast, 150ms); }
.drape-seg > i[data-on]::after { transform: none; opacity: 1; }
@keyframes drape-seg-blink { 50% { opacity: 0.45; } }
.drape-seg > i[data-head]::after { opacity: 0.2; transform: none; animation: drape-seg-blink 900ms var(--dui-ease-in-out, ease-in-out) infinite; }
@media (prefers-reduced-motion: reduce) {
  .drape-seg > i::after { transition-duration: 1ms; }
  .drape-seg > i[data-head]::after { animation: none; }
}
`;

interface SegmentBarProps {
  /** 0–1. */
  value: number;
  label: string;
  /** How many dashes. */
  count?: number;
  /** Blink the next dash while the work is going. */
  active?: boolean;
  className?: string;
}

export function SegmentBar({
  value,
  label,
  count = 32,
  active = true,
  className = "",
}: SegmentBarProps) {
  const v = Math.min(1, Math.max(0, value));
  const on = Math.round(v * count);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      className={`drape-seg ${className}`}
      style={{ "--count": count } as React.CSSProperties}
    >
      <style href="drapeui-segment-bar" precedence="drapeui">
        {css}
      </style>
      {Array.from({ length: count }, (_, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered cells
          key={i}
          data-on={i < on ? "" : undefined}
          data-head={active && i === on ? "" : undefined}
        />
      ))}
    </div>
  );
}
