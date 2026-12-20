import type { ReactNode } from "react";
import { PixelLoader, type PixelPattern } from "./pixel-loader";

/**
 * Status pills for work that takes a while (an assistant thinking, a search running).
 *
 * `ShimmerText`: muted text with a band of full-strength text passing over it, so the words
 * themselves look busy. The bright copy is a second, hidden-from-readers layer masked to a
 * moving band. `ThinkingPill`: a pill with a small dot-matrix tile and shimmering text.
 * `StatusPill`: steps such as Searching → Reading → Writing; on each change the old icon and
 * label roll up and blur out while the new ones roll in from below. All labels share one
 * grid cell, so the pill never changes width mid-run.
 *
 * With reduced motion the shimmer stops (the text stays readable at full strength) and the
 * steps cross-fade without moving.
 */
const css = `
@keyframes drape-shine-move { from { -webkit-mask-position: 150% 0; mask-position: 150% 0; } to { -webkit-mask-position: -50% 0; mask-position: -50% 0; } }
.drape-shine { position: relative; display: inline-block; color: var(--muted-foreground, #777); white-space: nowrap; }
.drape-shine__hi { position: absolute; inset: 0; color: var(--shine-color, var(--foreground, #111));
  -webkit-mask-image: linear-gradient(100deg, transparent 35%, #000 50%, transparent 65%); mask-image: linear-gradient(100deg, transparent 35%, #000 50%, transparent 65%);
  -webkit-mask-size: 250% 100%; mask-size: 250% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
  animation: drape-shine-move var(--shine-dur, 1.8s) linear infinite; }

.drape-status { display: inline-flex; align-items: center; gap: 0.55rem; }
.drape-status__stack { display: inline-grid; overflow: hidden; }
.drape-status__stack > * { grid-area: 1 / 1; display: inline-flex; align-items: center; justify-content: start;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)),
    opacity var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out), filter var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out); }
.drape-status__stack > [data-s="before"] { transform: translateY(-110%); opacity: 0; filter: blur(3px); }
.drape-status__stack > [data-s="after"] { transform: translateY(110%); opacity: 0; filter: blur(3px); }
.drape-status__icons > [data-s="before"] { transform: translateY(-80%) rotate(-40deg) scale(0.5); }
.drape-status__icons > [data-s="after"] { transform: translateY(80%) rotate(40deg) scale(0.5); }
@media (prefers-reduced-motion: reduce) {
  .drape-shine__hi { animation: none; -webkit-mask-image: none; mask-image: none; }
  .drape-status__stack > [data-s] { transform: none !important; filter: none !important; }
}
`;

const Style = () => (
  <style href="drapeui-thinking-pill" precedence="drapeui">
    {css}
  </style>
);

export function ShimmerText({
  children,
  active = true,
  className = "",
}: {
  children: string;
  /** False shows plain text at full strength. */
  active?: boolean;
  className?: string;
}) {
  if (!active) return <span className={`text-foreground ${className}`}>{children}</span>;
  return (
    <span className={`drape-shine ${className}`}>
      <Style />
      {children}
      <span aria-hidden className="drape-shine__hi">
        {children}
      </span>
    </span>
  );
}

export function ThinkingPill({
  label = "Thinking",
  pattern = "snake",
  tileClassName = "bg-foreground text-background",
  className = "",
}: {
  label?: string;
  pattern?: PixelPattern;
  /** Colours of the small square that holds the dot-matrix. */
  tileClassName?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2.5 rounded-full border bg-card py-1.5 pr-4 pl-1.5 text-sm font-medium shadow-sm ${className}`}
    >
      <span className={`grid size-7 shrink-0 place-items-center rounded-full ${tileClassName}`}>
        <PixelLoader pattern={pattern} size={4} cell="3px" gap="1.5px" radius="999px" />
      </span>
      <ShimmerText>{label}</ShimmerText>
    </span>
  );
}

export type StatusStep = {
  label: string;
  icon: ReactNode;
  /** False for a finished step: no shimmer. */
  busy?: boolean;
};

export function StatusPill({
  steps,
  index,
  className = "",
}: {
  steps: StatusStep[];
  index: number;
  className?: string;
}) {
  const state = (i: number) => (i < index ? "before" : i > index ? "after" : "active");
  return (
    <span
      role="status"
      aria-live="polite"
      className={`drape-status rounded-full border bg-card py-2 pr-4 pl-3 text-sm font-medium shadow-sm ${className}`}
    >
      <Style />
      <span className="drape-status__stack drape-status__icons size-4 shrink-0">
        {steps.map((s, i) => (
          <span key={s.label} data-s={state(i)} aria-hidden>
            {s.icon}
          </span>
        ))}
      </span>
      <span className="drape-status__stack">
        {steps.map((s, i) => (
          <span key={s.label} data-s={state(i)} aria-hidden={i !== index}>
            <ShimmerText active={i === index && s.busy !== false}>{s.label}</ShimmerText>
          </span>
        ))}
      </span>
    </span>
  );
}
