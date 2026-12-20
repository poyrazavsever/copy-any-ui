"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type CSSProperties, type ReactNode, useRef, useState } from "react";

/**
 * One frame, many slides, and a choice of how they change: `slide` pushes the old one out
 * the side you're heading away from, `fade` lays the new one over the old, `scale` grows the
 * new one in from slightly too close while the old one shrinks away, and `wipe` uncovers the
 * new one with a clip-path edge while the old one drifts back and darkens (good for
 * full-page sections). Anything inside a slide marked `data-rise` (with an optional
 * `--rise-i` for order) rises into place once the slide has arrived.
 *
 * Arrows, Home and End work when the frame has focus, a swipe works on touch, and each change
 * is announced. Every slide but the current one is `inert`. Works controlled (`index` +
 * `onIndexChange`) or on its own.
 */
const css = `
.drape-show { position: relative; overflow: hidden; display: grid; isolation: isolate; outline: none; touch-action: pan-y;
  --show-duration: calc(var(--dui-duration-slow, 400ms) * 1.6); }
.drape-show:focus-visible { box-shadow: 0 0 0 2px var(--background, #fff), 0 0 0 4px var(--ring, #888); }
.drape-show__slide { grid-area: 1 / 1; min-width: 0; min-height: 0; visibility: hidden; }
.drape-show__slide[data-state="current"], .drape-show__slide[data-state="in"] { visibility: visible; z-index: 2; }
.drape-show__slide[data-state="out"] { visibility: visible; z-index: 1; pointer-events: none; }
.drape-show__slide[data-state="in"], .drape-show__slide[data-state="out"] {
  animation-duration: var(--show-duration); animation-fill-mode: both;
  animation-timing-function: var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)); }

.drape-show[data-fx="slide"][data-dir="next"] > .drape-show__slide[data-state="in"] { animation-name: drape-show-from-right; }
.drape-show[data-fx="slide"][data-dir="next"] > .drape-show__slide[data-state="out"] { animation-name: drape-show-to-left; }
.drape-show[data-fx="slide"][data-dir="prev"] > .drape-show__slide[data-state="in"] { animation-name: drape-show-from-left; }
.drape-show[data-fx="slide"][data-dir="prev"] > .drape-show__slide[data-state="out"] { animation-name: drape-show-to-right; }
.drape-show[data-fx="fade"] > .drape-show__slide[data-state="in"] { animation-name: drape-show-fade-in; }
.drape-show[data-fx="scale"] > .drape-show__slide[data-state="in"] { animation-name: drape-show-zoom-in; }
.drape-show[data-fx="scale"] > .drape-show__slide[data-state="out"] { animation-name: drape-show-zoom-out; }
.drape-show[data-fx="wipe"][data-dir="next"] > .drape-show__slide[data-state="in"] { animation-name: drape-show-wipe-next; }
.drape-show[data-fx="wipe"][data-dir="prev"] > .drape-show__slide[data-state="in"] { animation-name: drape-show-wipe-prev; }
.drape-show[data-fx="wipe"][data-dir="next"] > .drape-show__slide[data-state="out"] { animation-name: drape-show-recede-left; }
.drape-show[data-fx="wipe"][data-dir="prev"] > .drape-show__slide[data-state="out"] { animation-name: drape-show-recede-right; }
.drape-show[data-fx="wipe"] > .drape-show__slide[data-state] { animation-timing-function: cubic-bezier(0.77, 0, 0.18, 1); }

.drape-show__slide[data-state="in"] [data-rise] {
  animation: drape-show-rise calc(var(--show-duration) * 0.7) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)) both;
  animation-delay: calc(var(--show-duration) * 0.45 + var(--rise-i, 0) * var(--dui-stagger, 40ms) * 2); }

@keyframes drape-show-from-right { from { transform: translateX(100%); } }
@keyframes drape-show-from-left { from { transform: translateX(-100%); } }
@keyframes drape-show-to-left { to { transform: translateX(-100%); } }
@keyframes drape-show-to-right { to { transform: translateX(100%); } }
@keyframes drape-show-fade-in { from { opacity: 0; } }
@keyframes drape-show-zoom-in { from { opacity: 0; transform: scale(1.14); filter: blur(6px); } }
@keyframes drape-show-zoom-out { to { opacity: 0; transform: scale(0.92); } }
@keyframes drape-show-wipe-next { from { clip-path: inset(0 0 0 100%); } to { clip-path: inset(0 0 0 0); } }
@keyframes drape-show-wipe-prev { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes drape-show-recede-left { to { transform: translateX(-14%); filter: brightness(0.55); } }
@keyframes drape-show-recede-right { to { transform: translateX(14%); filter: brightness(0.55); } }
@keyframes drape-show-rise { from { opacity: 0; transform: translateY(0.5em); } }

.drape-show__dot { display: grid; place-items: center; width: 1.25rem; height: 1.25rem; }
.drape-show__dot > span { width: 0.5rem; height: 0.5rem; border-radius: 9999px; background: currentColor; opacity: 0.45; transform: scale(0.75);
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-show__dot[aria-current="true"] > span { opacity: 1; transform: scale(1.15); }

@media (prefers-reduced-motion: reduce) {
  .drape-show .drape-show__slide[data-state="in"] { animation-name: drape-show-fade-in !important; animation-duration: var(--dui-duration-base, 200ms); }
  .drape-show .drape-show__slide[data-state="out"] { animation-name: none !important; }
  .drape-show__slide[data-state="in"] [data-rise] { animation: none; }
}
`;

export type SlideTransition = "slide" | "fade" | "scale" | "wipe";

export interface Slide {
  id: string;
  /** Read out with the slide's number: "Calder Bay". */
  label: string;
  content: ReactNode;
}

type View = { index: number; prev: number; dir: "next" | "prev"; moved: boolean };

export function Slideshow({
  slides,
  label,
  transition = "slide",
  index: controlled,
  onIndexChange,
  controls = true,
  dots = true,
  className = "",
  style,
}: {
  slides: Slide[];
  /** The carousel's accessible name. */
  label: string;
  transition?: SlideTransition;
  index?: number;
  onIndexChange?: (index: number) => void;
  /** Previous and next buttons over the sides. */
  controls?: boolean;
  dots?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const n = slides.length;
  const [own, setOwn] = useState(0);
  const index = controlled ?? own;
  const [hint, setHint] = useState<"next" | "prev" | null>(null);
  const [view, setView] = useState<View>({ index, prev: -1, dir: "next", moved: false });
  // Derive the transition from the index change during render, so the new slide never paints
  // a frame before its animation starts.
  if (view.index !== index) {
    const dir = hint ?? (index > view.index ? "next" : "prev");
    setHint(null);
    setView({ index, prev: view.index, dir, moved: true });
  }

  const go = (next: number, dir?: "next" | "prev") => {
    const to = ((next % n) + n) % n;
    if (to === index) return;
    setHint(dir ?? null);
    if (controlled === undefined) setOwn(to);
    onIndexChange?.(to);
  };

  const swipe = useRef<{ x: number; y: number } | null>(null);
  const current = slides[view.index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={`relative min-w-0 ${className}`}
      style={style}
    >
      <style href="drapeui-slideshow" precedence="drapeui">
        {css}
      </style>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the frame takes arrow keys */}
      <div
        className="drape-show size-full rounded-[inherit]"
        data-fx={transition}
        data-dir={view.dir}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the frame takes arrow keys
        tabIndex={0}
        onKeyDown={(e) => {
          const map: Record<string, () => void> = {
            ArrowRight: () => go(index + 1, "next"),
            ArrowLeft: () => go(index - 1, "prev"),
            Home: () => go(0, "prev"),
            End: () => go(n - 1, "next"),
          };
          const fn = map[e.key];
          if (fn) {
            e.preventDefault();
            fn();
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y))
            dx < 0 ? go(index + 1, "next") : go(index - 1, "prev");
        }}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        {slides.map((s, i) => {
          const state =
            i === view.index
              ? view.moved
                ? "in"
                : "current"
              : i === view.prev
                ? "out"
                : undefined;
          const shown = i === view.index;
          return (
            // biome-ignore lint/a11y/useSemanticElements: a carousel slide, not a form fieldset
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${s.label}`}
              aria-hidden={!shown}
              inert={!shown}
              data-state={state}
              className="drape-show__slide grid"
            >
              {s.content}
            </div>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        {view.moved ? `${current?.label}, ${view.index + 1} of ${n}` : ""}
      </p>
      {controls && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(index - 1, "prev")}
            className="absolute top-1/2 left-3 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur transition-transform hover:scale-105 active:scale-95"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(index + 1, "next")}
            className="absolute top-1/2 right-3 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur transition-transform hover:scale-105 active:scale-95"
          >
            <ChevronRight className="size-4" />
          </button>
        </>
      )}
      {dots && (
        <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center">
          <div className="flex rounded-full bg-black/35 px-1.5 py-0.5 text-white backdrop-blur">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to ${s.label}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className="drape-show__dot"
              >
                <span />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
