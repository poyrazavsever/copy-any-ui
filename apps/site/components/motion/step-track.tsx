/**
 * A horizontal stepper for checkouts and setup flows. When a step is finished, the line to
 * the next one fills from left to right, and only once it arrives does the next circle wake
 * up; the finished circle swaps its number for a check that draws itself. Going back runs
 * it in reverse. An ordered list with `aria-current="step"`, so screen readers hear where
 * you are. Pure CSS, works in server components.
 */
const css = `
.drape-steps { display: grid; grid-template-columns: repeat(var(--steps), minmax(0, 1fr)); list-style: none; margin: 0; padding: 0; }
.drape-step { position: relative; display: grid; justify-items: center; gap: 0.5rem; min-width: 0; text-align: center; }
.drape-step-line { position: absolute; top: calc(var(--node, 2rem) / 2 - 1px); left: calc(50% + var(--node, 2rem) / 2 + 4px);
  width: calc(100% - var(--node, 2rem) - 8px); height: 2px; border-radius: 2px; overflow: hidden;
  background: color-mix(in oklab, var(--foreground, #000) 12%, transparent); }
.drape-step-line > i { position: absolute; inset: 0; background: var(--step-color, var(--primary)); transform-origin: 0 50%; transform: scaleX(0);
  transition: transform calc(var(--dui-duration-slow, 360ms) * 1.4) var(--dui-ease-in-out, ease-in-out); }
.drape-step[data-state="done"] .drape-step-line > i { transform: scaleX(1); }
.drape-step-node { position: relative; display: grid; place-items: center; width: var(--node, 2rem); height: var(--node, 2rem);
  border-radius: 999px; font-size: 0.8rem; font-weight: 600; font-variant-numeric: tabular-nums;
  border: 1.5px solid color-mix(in oklab, var(--foreground, #000) 18%, transparent); color: var(--muted-foreground, #666);
  background: var(--card, #fff);
  transition: background-color var(--dui-duration-base, 220ms), border-color var(--dui-duration-base, 220ms), color var(--dui-duration-base, 220ms),
    transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, ease-out); }
.drape-step-node > * { grid-area: 1 / 1; transition: opacity var(--dui-duration-base, 220ms), transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, ease-out); }
.drape-step-node svg { width: 55%; height: 55%; opacity: 0; transform: scale(0.5); }
.drape-step-node path { stroke-dasharray: 24; stroke-dashoffset: 24; transition: stroke-dashoffset var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-step-node::after { content: ""; position: absolute; inset: -5px; border-radius: inherit; border: 2px solid var(--step-color, var(--primary));
  opacity: 0; transform: scale(0.8); transition: opacity var(--dui-duration-base, 220ms), transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, ease-out); }
/* The next circle waits for the line to arrive before it lights. */
.drape-step[data-state="current"] .drape-step-node { border-color: var(--step-color, var(--primary)); color: var(--foreground, #000);
  transition-delay: calc(var(--dui-duration-slow, 360ms) * 1.1); }
.drape-step[data-state="current"] .drape-step-node::after { opacity: 0.25; transform: scale(1); transition-delay: calc(var(--dui-duration-slow, 360ms) * 1.1); }
.drape-step[data-state="done"] .drape-step-node { background: var(--step-color, var(--primary)); border-color: var(--step-color, var(--primary));
  color: var(--primary-foreground, #fff); animation: drape-step-pop var(--dui-duration-slow, 360ms) var(--dui-ease-spring, ease-out); }
.drape-step[data-state="done"] .drape-step-node > span { opacity: 0; transform: scale(0.5); }
.drape-step[data-state="done"] .drape-step-node svg { opacity: 1; transform: scale(1); }
.drape-step[data-state="done"] .drape-step-node path { stroke-dashoffset: 0; transition-delay: 80ms; }
@keyframes drape-step-pop { 40% { transform: scale(1.15); } }
.drape-step-label { min-width: 0; max-width: 100%; font-size: 0.75rem; line-height: 1.2; color: var(--muted-foreground, #666);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: color var(--dui-duration-base, 220ms); }
.drape-step:not([data-state="upcoming"]) .drape-step-label { color: var(--foreground, #000); }
@media (prefers-reduced-motion: reduce) {
  .drape-step-line > i, .drape-step-node, .drape-step-node > *, .drape-step-node path, .drape-step-node::after { transition-duration: 1ms; transition-delay: 0s !important; }
  .drape-step-node { animation: none !important; }
}
`;

interface StepTrackProps {
  steps: string[];
  /** Index of the step you're on. Steps before it are done; `steps.length` means all done. */
  current: number;
  className?: string;
}

export function StepTrack({ steps, current, className = "" }: StepTrackProps) {
  return (
    <ol
      className={`drape-steps ${className}`}
      style={{ "--steps": steps.length } as React.CSSProperties}
    >
      <style href="drapeui-step-track" precedence="drapeui">
        {css}
      </style>
      {steps.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming";
        return (
          <li
            key={label}
            className="drape-step"
            data-state={state}
            aria-current={state === "current" ? "step" : undefined}
          >
            {i < steps.length - 1 && (
              <span aria-hidden className="drape-step-line">
                <i />
              </span>
            )}
            <span className="drape-step-node">
              <span aria-hidden>{i + 1}</span>
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="drape-step-label">
              {label}
              {state === "done" && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
