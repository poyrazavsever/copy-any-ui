"use client";

import { type ReactNode, useRef, useState } from "react";

/**
 * An open book whose pages turn: each leaf swings over the spine in 3D, its far side
 * catching a shadow as it stands on edge, and lands as the next left-hand page. Click (or
 * tap) the right page to turn forward and the left page to turn back, drag a page sideways,
 * or use the arrow keys, Home and End. Pages are given in reading order: the first is the
 * left page of the opening spread; every two after it are the two sides of one leaf.
 */
const css = `
.drape-book { position: relative; perspective: 2200px; outline: none; container-type: inline-size; user-select: none; -webkit-user-select: none; touch-action: pan-y; }
.drape-book:focus-visible { box-shadow: 0 0 0 2px var(--background, #fff), 0 0 0 4px var(--ring, #888); }
.drape-book__half { position: absolute; top: 0; bottom: 0; width: 50%; overflow: hidden; }
.drape-book__half[data-side="left"] { left: 0; }
.drape-book__half[data-side="right"] { left: 50%; }
.drape-book__leaf { position: absolute; top: 0; bottom: 0; left: 50%; width: 50%; transform-origin: left center; transform-style: preserve-3d;
  transition: transform calc(var(--dui-duration-slow, 400ms) * 2.4) cubic-bezier(0.645, 0.045, 0.355, 1); }
.drape-book__leaf[data-flipped] { transform: rotateY(-180deg); }
.drape-book__face { position: absolute; inset: 0; overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.drape-book__face[data-back] { transform: rotateY(180deg); }
/* The crease: a soft shadow at the spine edge of every page. */
.drape-book__face::after, .drape-book__half::after { content: ""; position: absolute; inset: 0; pointer-events: none; }
.drape-book__face:not([data-back])::after, .drape-book__half[data-side="right"]::after { background: linear-gradient(to right, rgb(0 0 0 / 0.16), transparent 9%); }
.drape-book__face[data-back]::after, .drape-book__half[data-side="left"]::after { background: linear-gradient(to left, rgb(0 0 0 / 0.16), transparent 9%); }
/* While a leaf turns, its faces darken as they stand on edge and lighten as they land. */
.drape-book__leaf[data-moving] .drape-book__face > [data-shade] { animation: drape-book-shade calc(var(--dui-duration-slow, 400ms) * 2.4) ease-in-out; }
@keyframes drape-book-shade { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .drape-book__leaf { transition-duration: 1ms; }
  .drape-book__leaf[data-moving] .drape-book__face > [data-shade] { animation: none; }
}
`;

export function PageFlip({
  pages,
  label,
  className = "",
}: {
  pages: ReactNode[];
  label: string;
  className?: string;
}) {
  const leaves = Math.floor((pages.length - 1) / 2);
  const [flipped, setFlipped] = useState(0);
  const [moving, setMoving] = useState<number | null>(null);
  const timer = useRef(0);
  const drag = useRef<{ x: number } | null>(null);

  const turn = (to: number) => {
    const next = Math.max(0, Math.min(leaves, to));
    if (next === flipped) return;
    // The leaf that moves rides above the others until it lands.
    setMoving(Math.min(next, flipped));
    setFlipped(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMoving(null), 1000);
  };

  const spread = flipped === 0 ? "Opening spread" : `Spread ${flipped + 1} of ${leaves + 1}`;

  return (
    <section
      aria-roledescription="book"
      aria-label={label}
      className={`grid min-w-0 gap-3 ${className}`}
    >
      <style href="drapeui-page-flip" precedence="drapeui">
        {css}
      </style>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the book takes arrow keys */}
      <div
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the book takes arrow keys
        tabIndex={0}
        className="drape-book aspect-[3/2] w-full rounded-md"
        onKeyDown={(e) => {
          const map: Record<string, number> = {
            ArrowRight: flipped + 1,
            ArrowLeft: flipped - 1,
            Home: 0,
            End: leaves,
          };
          if (e.key in map) {
            e.preventDefault();
            turn(map[e.key]);
          }
        }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX };
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 30) return turn(dx < 0 ? flipped + 1 : flipped - 1);
          const r = e.currentTarget.getBoundingClientRect();
          turn(e.clientX > r.left + r.width / 2 ? flipped + 1 : flipped - 1);
        }}
      >
        <div className="drape-book__half" data-side="left" aria-hidden={flipped !== 0}>
          {pages[0]}
        </div>
        <div className="drape-book__half" data-side="right" aria-hidden={flipped !== leaves}>
          {pages[leaves * 2 + 1] ?? <div className="size-full bg-[#f4efe4] dark:bg-[#2a2722]" />}
        </div>
        {Array.from({ length: leaves }, (_, k) => {
          const isFlipped = k < flipped;
          const z = k === moving ? 200 : isFlipped ? 10 + k : 10 + leaves - k;
          return (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: leaves are positional
              key={k}
              className="drape-book__leaf"
              data-flipped={isFlipped ? "" : undefined}
              data-moving={k === moving ? "" : undefined}
              style={{ zIndex: z }}
            >
              <div className="drape-book__face" aria-hidden={!(k === flipped && !isFlipped)}>
                {pages[2 * k + 1]}
                <span
                  data-shade
                  className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/35 to-black/5 opacity-0"
                />
              </div>
              <div className="drape-book__face" data-back aria-hidden={!(k === flipped - 1)}>
                {pages[2 * k + 2]}
                <span
                  data-shade
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 to-black/5 opacity-0"
                />
              </div>
            </div>
          );
        })}
      </div>
      <p aria-live="polite" className="text-center text-xs text-muted-foreground">
        {spread}
      </p>
      <div className="flex justify-center gap-2">
        <button
          type="button"
          onClick={() => turn(flipped - 1)}
          disabled={flipped === 0}
          className="rounded-full border px-4 py-1.5 text-sm transition-colors hover:bg-muted disabled:opacity-40"
        >
          Previous page
        </button>
        <button
          type="button"
          onClick={() => turn(flipped + 1)}
          disabled={flipped === leaves}
          className="rounded-full border px-4 py-1.5 text-sm transition-colors hover:bg-muted disabled:opacity-40"
        >
          Next page
        </button>
      </div>
    </section>
  );
}
