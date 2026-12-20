"use client";

import { type CSSProperties, type ReactNode, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { accordionKeys, DisclosureRegion } from "./smooth-disclosure";

/**
 * Numbered steps where one is open, joined by a line down the left. Every step above the open
 * one counts as done: its number turns into a tick and its piece of the line fills from the
 * top, one piece after another, so the line seems to pour down to where you are. Moving back up
 * empties it from the bottom. The pieces are `scaleY` on a fixed track, so nothing is measured.
 * Reduced motion: the line and ticks change at once.
 */
const css = `
.drape-rail__fill { transform: scaleY(0); transform-origin: 50% 0;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)) var(--rail-delay, 0ms); }
.drape-rail__step[data-done="true"] .drape-rail__fill { transform: scaleY(1); }
.drape-rail__dot { transition: background-color var(--dui-duration-base, 220ms) ease-out var(--rail-delay, 0ms),
  color var(--dui-duration-base, 220ms) ease-out var(--rail-delay, 0ms), border-color var(--dui-duration-base, 220ms) ease-out; }
.drape-rail__num, .drape-rail__tick { grid-area: 1 / 1; transition: opacity var(--dui-duration-base, 220ms) ease-out, transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-rail__tick { opacity: 0; transform: scale(0.4); }
.drape-rail__step[data-done="true"] .drape-rail__tick { opacity: 1; transform: none; }
.drape-rail__step[data-done="true"] .drape-rail__num { opacity: 0; transform: scale(0.4); }
@media (prefers-reduced-motion: reduce) {
  .drape-rail__fill, .drape-rail__dot, .drape-rail__num, .drape-rail__tick { transition: none; }
}
`;

export interface RailStep {
  id: string;
  title: string;
  meta?: string;
  /** Gets `next`, which marks this step done and opens the one after (or finishes). */
  body: (next: () => void) => ReactNode;
}

export function StepRail({
  steps,
  initial = 0,
  className,
}: {
  steps: RailStep[];
  initial?: number;
  className?: string;
}) {
  const uid = useId();
  // `at` is how far you've got (steps.length once finished); `open` is the expanded step, or -1.
  const [at, setAt] = useState(initial);
  const [prev, setPrev] = useState(initial);
  const [open, setOpen] = useState(initial);
  const goingDown = at >= prev;
  const reach = (i: number) => {
    setPrev(at);
    setAt(i);
    setOpen(i < steps.length ? i : -1);
  };

  return (
    <ol className={cn("grid", className)} data-accordion="">
      <style href="drapeui-step-rail" precedence="drapeui">
        {css}
      </style>
      {steps.map((s, i) => {
        const isOpen = i === open;
        const done = i < at;
        const last = i === steps.length - 1;
        // Pieces fill top to bottom going forward and empty bottom to top going back.
        const order = goingDown ? i - Math.min(prev, at) : Math.max(prev, at) - 1 - i;
        const delay = `calc(${Math.max(0, order)} * var(--dui-duration-slow, 360ms) * 0.55)`;
        return (
          <li
            key={s.id}
            className="drape-rail__step grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 sm:gap-x-4"
            data-done={done}
            style={{ "--rail-delay": delay } as CSSProperties}
          >
            <div className="flex flex-col items-center">
              <span
                aria-hidden
                className={cn(
                  "drape-rail__dot grid size-8 shrink-0 place-items-center rounded-full border text-sm font-semibold",
                  done || isOpen
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground",
                )}
              >
                <span className="drape-rail__num">{i + 1}</span>
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  className="drape-rail__tick size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              </span>
              {!last && (
                <span aria-hidden className="relative my-1 w-0.5 flex-1 rounded-full bg-border">
                  <span className="drape-rail__fill absolute inset-0 rounded-full bg-primary" />
                </span>
              )}
            </div>
            <div className={cn("min-w-0", !last && "pb-3")}>
              <h3 className="m-0">
                <button
                  type="button"
                  id={`${uid}-${s.id}-t`}
                  aria-expanded={isOpen}
                  aria-controls={`${uid}-${s.id}-p`}
                  data-accordion-trigger=""
                  onClick={() => (isOpen ? setOpen(-1) : reach(i))}
                  onKeyDown={accordionKeys}
                  className="flex min-h-8 w-full min-w-0 flex-wrap items-baseline gap-x-3 rounded-md py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className={cn("font-medium", done && "text-muted-foreground")}>
                    {s.title}
                  </span>
                  {s.meta && <span className="text-xs text-muted-foreground">{s.meta}</span>}
                  <span className="sr-only">{done ? "(done)" : ""}</span>
                </button>
              </h3>
              <DisclosureRegion
                open={isOpen}
                id={`${uid}-${s.id}-p`}
                labelledBy={`${uid}-${s.id}-t`}
                className="pb-2 pt-1 text-sm text-muted-foreground"
              >
                {s.body(() => reach(i + 1))}
              </DisclosureRegion>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
