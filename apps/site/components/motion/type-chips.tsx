"use client";

import { type ReactNode, useLayoutEffect, useState } from "react";

/**
 * A sentence that types itself out with little chips in it: a person, a file, a date.
 * Text arrives a character at a time behind a caret, and each chip pops in whole, with a
 * small spring, when the typing reaches it. The finished sentence is laid out invisibly
 * underneath from the start, so lines never reflow as it types. Screen readers get the
 * whole sentence at once, chips read by their labels. Change `run` to type it again; with
 * reduced motion it's all there at once.
 */
const css = `
.drape-tchips { display: grid; }
.drape-tchips > * { grid-area: 1 / 1; }
.drape-tchips > [data-ghost] { visibility: hidden; }
.drape-tchip { display: inline-flex; align-items: center; gap: 0.3em; vertical-align: 0.05em; line-height: 1.2;
  padding: 0.08em 0.4em; margin: 0 0.06em; border-radius: 0.4em; font-size: 0.82em; font-weight: 500; white-space: nowrap; }
.drape-tchips > [data-live] .drape-tchip { animation: drape-tchip-pop var(--dui-duration-slow, 320ms) var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)) both; }
@keyframes drape-tchip-pop { from { transform: scale(0.3); opacity: 0; } }
.drape-tchips__caret { display: inline-block; width: 2px; height: 1em; margin-left: 1px; vertical-align: -0.12em; background: currentColor;
  animation: drape-tchip-caret 1s steps(1) infinite; }
@keyframes drape-tchip-caret { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-tchips > [data-live] .drape-tchip, .drape-tchips__caret { animation: none; }
}
`;

export type ChipSegment = string | { chip: ReactNode; label: string; className?: string };

interface TypeChipsProps {
  segments: ChipSegment[];
  /** Milliseconds per character. A chip counts as one. */
  speed?: number;
  /** Change it to type again. */
  run?: number;
  className?: string;
}

const unitsOf = (s: ChipSegment) => (typeof s === "string" ? s.length : 1);

export function TypeChips({ segments, speed = 28, run = 0, className = "" }: TypeChipsProps) {
  const total = segments.reduce((n, s) => n + unitsOf(s), 0);
  const [shown, setShown] = useState(total);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new `run` types it again
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(total);
      return;
    }
    setShown(0);
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= total) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [run, total, speed]);

  const render = (limit: number) => {
    let left = limit;
    const out: ReactNode[] = [];
    segments.forEach((s, i) => {
      if (left <= 0) return;
      if (typeof s === "string") {
        out.push(s.slice(0, left));
        left -= s.length;
      } else {
        out.push(
          // biome-ignore lint/suspicious/noArrayIndexKey: segments are fixed and in order
          <span key={i} className={`drape-tchip ${s.className ?? ""}`}>
            {s.chip}
          </span>,
        );
        left -= 1;
      }
    });
    return out;
  };

  const plain = segments.map((s) => (typeof s === "string" ? s : s.label)).join("");
  return (
    <p className={`drape-tchips ${className}`}>
      <style href="drapeui-type-chips" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{plain}</span>
      <span data-ghost aria-hidden>
        {render(total)}
      </span>
      <span data-live aria-hidden>
        {render(shown)}
        {shown < total && <span className="drape-tchips__caret" />}
      </span>
    </p>
  );
}
