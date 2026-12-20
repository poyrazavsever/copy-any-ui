/**
 * A bar for amounts that have a limit: storage, API calls, seats, a file on its way up. It
 * grows in from empty when it first appears (pass `delay` to stagger a group), glides to new
 * values, and changes colour as it nears the limit. The moment it crosses into the warning
 * zone it gives one short flash, so the change is noticed. While `active`, faint stripes
 * drift along the fill to say the work is still going. A real `progressbar`. Pure CSS.
 */
const css = `
.drape-meter { position: relative; height: var(--meter-height, 8px); border-radius: 999px; overflow: hidden;
  background: color-mix(in oklab, var(--foreground, #000) 9%, transparent); }
.drape-meter__fill { position: absolute; inset: 0; border-radius: inherit; transform-origin: 0 50%; transform: scaleX(var(--v));
  background-color: var(--meter-color, var(--primary));
  transition: transform calc(var(--dui-duration-slow, 360ms) * 1.6) var(--dui-ease-out, ease-out), background-color var(--dui-duration-slow, 360ms);
  animation: drape-meter-in calc(var(--dui-duration-slow, 360ms) * 2.4) var(--dui-ease-out, ease-out) backwards;
  animation-delay: var(--delay, 0ms); }
@keyframes drape-meter-in { from { transform: scaleX(0); } }
.drape-meter[data-tone="warn"] .drape-meter__fill { background-color: var(--meter-warn, oklch(0.75 0.16 65)); }
.drape-meter[data-tone="full"] .drape-meter__fill { background-color: var(--meter-full, var(--destructive, #d33)); }
.drape-meter::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0;
  background: var(--meter-warn, oklch(0.75 0.16 65)); }
/* The animation starts when the attribute starts matching: one flash per crossing. */
.drape-meter[data-tone="warn"]::after { animation: drape-meter-flash 700ms var(--dui-ease-out, ease-out); }
.drape-meter[data-tone="full"]::after { background: var(--meter-full, var(--destructive, #d33)); animation: drape-meter-flash 700ms var(--dui-ease-out, ease-out); }
@keyframes drape-meter-flash { 0% { opacity: 0; } 25% { opacity: 0.35; } 100% { opacity: 0; } }
/* Stripes sit on their own layer, clipped to the fill, so turning them on or off never restarts the grow-in. */
.drape-meter__stripes { position: absolute; inset: 0; border-radius: inherit; opacity: 0; pointer-events: none;
  clip-path: inset(0 calc((1 - var(--v)) * 100%) 0 0 round 999px);
  background: repeating-linear-gradient(-45deg, transparent 0 6px, color-mix(in oklab, white 24%, transparent) 6px 12px);
  background-size: 17px 100%;
  transition: clip-path calc(var(--dui-duration-slow, 360ms) * 1.6) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 220ms); }
.drape-meter[data-active] .drape-meter__stripes { opacity: 1; animation: drape-meter-stripes 700ms linear infinite; }
@keyframes drape-meter-stripes { to { background-position: 17px 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-meter__fill { transition-duration: 1ms; animation: none !important; }
  .drape-meter::after, .drape-meter__stripes { animation: none !important; transition-duration: 1ms; }
}
`;

interface MeterBarProps {
  /** 0–1. */
  value: number;
  label: string;
  /** Where the warning colour starts. */
  warnAt?: number;
  /** Where it turns red. */
  fullAt?: number;
  /** Stripes drift along the fill while true. */
  active?: boolean;
  /** Delay before the first grow-in, e.g. "120ms". */
  delay?: string;
  /** Value text for screen readers, e.g. "62 of 100 GB". */
  valueText?: string;
  className?: string;
}

export function MeterBar({
  value,
  label,
  warnAt = 0.8,
  fullAt = 1,
  active = false,
  delay,
  valueText,
  className = "",
}: MeterBarProps) {
  const v = Math.min(1, Math.max(0, value));
  const tone = v >= fullAt ? "full" : v >= warnAt ? "warn" : "ok";
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-valuetext={valueText}
      data-tone={tone}
      data-active={active ? "" : undefined}
      className={`drape-meter ${className}`}
      style={{ "--v": v, "--delay": delay } as React.CSSProperties}
    >
      <style href="drapeui-meter-bar" precedence="drapeui">
        {css}
      </style>
      <span className="drape-meter__fill" />
      <span className="drape-meter__stripes" />
    </div>
  );
}
