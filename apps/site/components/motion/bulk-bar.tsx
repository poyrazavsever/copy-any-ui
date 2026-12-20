"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { NumberRoll } from "./number-roll";

/**
 * The action bar that rises from the bottom of a table once rows are selected, with a count
 * that rolls as the selection grows or shrinks. Place it inside a `relative` box around the
 * table (not inside the scrolling part), so it floats over the last rows without moving them.
 * While nothing is selected it is hidden and `inert`. When it leaves and focus was inside,
 * focus returns to `returnFocus` so it isn't lost.
 */
const css = `
.drape-bulk { position: absolute; left: 50%; bottom: 0.75rem; z-index: 20; max-width: calc(100% - 1.5rem);
  translate: -50% 0; transform: translateY(0); opacity: 1;
  transition: transform calc(var(--dui-duration-slow, 400ms) * 1.1) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)),
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-bulk[data-hidden] { transform: translateY(calc(100% + 1rem)); opacity: 0;
  transition-timing-function: var(--dui-ease-in, cubic-bezier(0.4, 0, 1, 1)); }
@media (prefers-reduced-motion: reduce) {
  .drape-bulk, .drape-bulk[data-hidden] { transform: none; transition: opacity var(--dui-duration-base, 200ms) linear; }
}
`;

interface BulkBarProps {
  count: number;
  /** The actions, e.g. buttons for Export and Delete. */
  children: ReactNode;
  onClear: () => void;
  /** What the rows are, for the count: "member" → "3 members selected". */
  noun?: string;
  returnFocus?: () => HTMLElement | null | undefined;
}

export function BulkBar({ count, children, onClear, noun = "row", returnFocus }: BulkBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = count > 0;
  // The last non-zero count stays on the bar while it slides away, instead of rolling to 0.
  const lastCount = useRef(count);
  if (count > 0) lastCount.current = count;
  const n = lastCount.current;

  useEffect(() => {
    if (shown) return;
    if (ref.current?.contains(document.activeElement)) returnFocus?.()?.focus();
  }, [shown, returnFocus]);

  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label="Selected rows"
      data-hidden={shown ? undefined : ""}
      inert={!shown}
      className="drape-bulk flex items-center gap-1 rounded-xl border bg-popover py-1.5 pr-1.5 pl-3 text-sm text-popover-foreground shadow-lg"
    >
      <style href="drapeui-bulk-bar" precedence="drapeui">
        {css}
      </style>
      <span className="mr-1.5 whitespace-nowrap font-medium" aria-live="polite">
        <NumberRoll value={n} /> {n === 1 ? noun : `${noun}s`} selected
      </span>
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      {children}
      <button
        type="button"
        onClick={onClear}
        aria-label="Clear selection"
        className="ml-0.5 grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
