"use client";

import { ChevronsLeftRight } from "lucide-react";
import { type CSSProperties, type ReactNode, useRef, useState } from "react";

/**
 * Two versions of one picture, split by a handle you drag: the `before` layer shows to the
 * left of the line and `after` to the right. On first view the handle sways once to show
 * it moves. Clicking the picture glides the line there; dragging follows exactly. The handle
 * is a real slider: arrows move it 2% (Shift for 10%), Home and End go to the edges, and the
 * corner labels fade as the line covers them.
 *
 * The position is a registered custom property (`@property --compare-pos`), so the sway and
 * the glide are plain CSS animations of a single value, and only `clip-path` and
 * `transform` change.
 */
const css = `
@property --compare-pos { syntax: "<percentage>"; inherits: true; initial-value: 50%; }
.drape-compare { position: relative; display: grid; overflow: hidden; touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: ew-resize; }
.drape-compare > [data-layer] { grid-area: 1 / 1; min-width: 0; }
.drape-compare > [data-layer="before"] { clip-path: inset(0 calc(100% - var(--compare-pos)) 0 0); }
.drape-compare[data-glide] { transition: --compare-pos var(--dui-duration-slow, 400ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)); }
.drape-compare[data-intro] { animation: drape-compare-sway 1.8s cubic-bezier(0.45, 0, 0.25, 1) 0.4s both; }
@keyframes drape-compare-sway { 0% { --compare-pos: 50%; } 30% { --compare-pos: 32%; } 65% { --compare-pos: 66%; } 100% { --compare-pos: 50%; } }
.drape-compare__rail { position: absolute; inset: 0; pointer-events: none; transform: translateX(var(--compare-pos)); }
.drape-compare__line { position: absolute; top: 0; bottom: 0; left: -1px; width: 2px; background: #fff; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.12); }
.drape-compare__handle { position: absolute; top: 50%; left: 0; translate: -50% -50%; pointer-events: auto; cursor: ew-resize;
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-compare[data-drag] .drape-compare__handle { transform: scale(1.12); }
.drape-compare__tag { transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) {
  .drape-compare[data-intro] { animation: none; }
  .drape-compare[data-glide] { transition: none; }
}
`;

export function CompareSlider({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  label,
  initial = 50,
  className = "",
}: {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Names the handle: "Compare the raw and graded photo". */
  label: string;
  initial?: number;
  className?: string;
}) {
  const [pos, setPos] = useState(initial);
  const [intro, setIntro] = useState(true);
  const [glide, setGlide] = useState(false);
  const [drag, setDrag] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);

  const at = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return pos;
    return Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
  };
  const set = (v: number, smooth: boolean) => {
    setIntro(false);
    setGlide(smooth);
    setPos(Math.round(v * 10) / 10);
  };

  return (
    <div
      ref={ref}
      className={`drape-compare ${className}`}
      data-intro={intro ? "" : undefined}
      data-glide={glide ? "" : undefined}
      data-drag={drag ? "" : undefined}
      style={{ "--compare-pos": `${pos}%` } as CSSProperties}
      onAnimationEnd={() => setIntro(false)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        start.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(true);
        set(at(e.clientX), !(e.target as HTMLElement).closest("[role=slider]"));
      }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        if (Math.abs(e.clientX - start.current) > 2) set(at(e.clientX), false);
      }}
      onPointerUp={() => {
        start.current = null;
        setDrag(false);
      }}
      onPointerCancel={() => {
        start.current = null;
        setDrag(false);
      }}
    >
      <style href="drapeui-compare-slider" precedence="drapeui">
        {css}
      </style>
      <div data-layer="after" className="grid">
        {after}
      </div>
      <div data-layer="before" className="grid">
        {before}
      </div>
      <span
        className="drape-compare__tag pointer-events-none absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur"
        style={{ opacity: pos < 18 ? 0 : 1 }}
      >
        {beforeLabel}
      </span>
      <span
        className="drape-compare__tag pointer-events-none absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur"
        style={{ opacity: pos > 82 ? 0 : 1 }}
      >
        {afterLabel}
      </span>
      <div className="drape-compare__rail">
        <span className="drape-compare__line" />
        <span
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}% ${beforeLabel}, ${100 - Math.round(pos)}% ${afterLabel}`}
          className="drape-compare__handle grid size-10 place-items-center rounded-full border-2 border-white bg-black/45 text-white shadow-lg backdrop-blur outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          onKeyDown={(e) => {
            const big = e.shiftKey ? 10 : 2;
            const map: Record<string, number> = {
              ArrowRight: pos + big,
              ArrowUp: pos + big,
              ArrowLeft: pos - big,
              ArrowDown: pos - big,
              PageUp: pos + 10,
              PageDown: pos - 10,
              Home: 0,
              End: 100,
            };
            if (e.key in map) {
              e.preventDefault();
              set(Math.max(0, Math.min(100, map[e.key])), true);
            }
          }}
        >
          <ChevronsLeftRight className="size-4" aria-hidden />
        </span>
      </div>
    </div>
  );
}
