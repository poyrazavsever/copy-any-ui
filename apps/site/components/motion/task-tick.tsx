/**
 * The small status mark beside a task: a dashed circle while it waits, a turning arc while
 * it runs, and a filled circle whose check draws itself when it's done (or a cross when it
 * failed). The states share one spot and swap with a little spring, so a list of tasks can
 * tick off one after another without anything shifting. Pure CSS.
 */
const css = `
.drape-tick { position: relative; display: inline-grid; flex: none; width: var(--tick-size, 1.25rem); height: var(--tick-size, 1.25rem); color: var(--tick-color, var(--primary)); }
.drape-tick > svg { grid-area: 1 / 1; width: 100%; height: 100%;
  transition: opacity var(--dui-duration-base, 220ms), transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, ease-out); }
.drape-tick__wait circle { fill: none; stroke: color-mix(in oklab, var(--foreground, #000) 30%, transparent); stroke-width: 1.6; stroke-dasharray: 3 3; }
.drape-tick__run circle { fill: none; stroke-width: 2.2; }
.drape-tick__run .bg { stroke: color-mix(in oklab, currentColor 20%, transparent); }
.drape-tick__run .arc { stroke: currentColor; stroke-linecap: round; stroke-dasharray: 14 100; transform-origin: 50% 50%; }
.drape-tick[data-state="running"] .drape-tick__run .arc { animation: drape-tick-spin 800ms linear infinite; }
@keyframes drape-tick-spin { to { transform: rotate(360deg); } }
.drape-tick__done circle { fill: currentColor; }
.drape-tick__done path { fill: none; stroke: var(--primary-foreground, #fff); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 16; stroke-dashoffset: 16; transition: stroke-dashoffset var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) 90ms; }
.drape-tick[data-state="failed"] { color: var(--destructive, #d33); }
.drape-tick__done .cross { stroke: #fff; stroke-dasharray: none; stroke-dashoffset: 0; }
.drape-tick:not([data-state="todo"]) .drape-tick__wait,
.drape-tick:not([data-state="running"]) .drape-tick__run,
.drape-tick:not([data-state="done"]):not([data-state="failed"]) .drape-tick__done { opacity: 0; transform: scale(0.4); }
.drape-tick[data-state="done"] .drape-tick__done .check { stroke-dashoffset: 0; }
@media (prefers-reduced-motion: reduce) {
  .drape-tick > svg, .drape-tick__done path { transition-duration: 1ms; transform: none !important; }
  .drape-tick[data-state="running"] .drape-tick__run .arc { animation-duration: 2.4s; }
}
`;

export type TaskState = "todo" | "running" | "done" | "failed";

const SAY: Record<TaskState, string> = {
  todo: "Not started",
  running: "In progress",
  done: "Done",
  failed: "Failed",
};

export function TaskTick({
  state,
  decorative = false,
  className = "",
}: {
  state: TaskState;
  /** Hide it from screen readers when the state is already said nearby (a checkbox). */
  decorative?: boolean;
  className?: string;
}) {
  return (
    <span className={`drape-tick ${className}`} data-state={state}>
      {!decorative && <span className="sr-only">{SAY[state]}</span>}
      <style href="drapeui-task-tick" precedence="drapeui">
        {css}
      </style>
      <svg aria-hidden className="drape-tick__wait" viewBox="0 0 20 20">
        <circle cx="10" cy="10" r="8.5" />
      </svg>
      <svg aria-hidden className="drape-tick__run" viewBox="0 0 20 20">
        <circle className="bg" cx="10" cy="10" r="8" />
        <circle className="arc" cx="10" cy="10" r="8" />
      </svg>
      <svg aria-hidden className="drape-tick__done" viewBox="0 0 20 20">
        <circle cx="10" cy="10" r="10" />
        {state === "failed" ? (
          <path className="cross" d="M6.5 6.5l7 7M13.5 6.5l-7 7" />
        ) : (
          <path className="check" d="M5.8 10.4l2.8 2.8 5.6-6" />
        )}
      </svg>
    </span>
  );
}
