"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * A drawn object you pick up and turn with your hand. `children` is called with the angle in
 * degrees, 0 to 360, so any drawing can answer: an SVG, a canvas, a CSS 3D box or a strip of
 * frames. It swings a little when it first comes into view, which is how people learn that it
 * moves. Let go while moving and it coasts to a stop, or settles on the nearest of `stops`.
 */

const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-turn { touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: grab; }
  .drape-turn[data-held] { cursor: grabbing; }
  .drape-turn:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: 6px; border-radius: var(--radius, 0.5rem); }
}
`;

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const wrap = (deg: number) => ((deg % 360) + 360) % 360;
/** Pixels of travel before a press becomes a drag, so things on the object can still be clicked. */
const SLOP = 6;

interface TurnObjectProps {
  /** Names the object for screen readers, e.g. "Harbour mug, turn it". */
  label: string;
  children: (angle: number) => ReactNode;
  initial?: number;
  /** Degrees turned by a drag across the object's full width. */
  sweep?: number;
  /** How long it coasts: 0 stops dead, 0.97 glides for a while. */
  glide?: number;
  /** Number of resting places around the circle, e.g. 8 for eight plates. 0 rests anywhere. */
  stops?: number;
  /** How far it swings to show that it moves, in degrees. 0 turns the hint off. */
  hint?: number;
  /** Words for the current angle, in the site's language, e.g. (a) => plates[...]. */
  describe?: (angle: number) => string;
  /** Called when it comes to rest. */
  onRest?: (angle: number) => void;
  className?: string;
}

export function TurnObject({
  label,
  children,
  initial = 0,
  sweep = 180,
  glide = 0.94,
  stops = 0,
  hint = 14,
  describe,
  onRest,
  className = "",
}: TurnObjectProps) {
  const [angle, setAngle] = useState(wrap(initial));
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const now = useRef(wrap(initial));
  const press = useRef<{ x: number; t: number; v: number; from: number; dragging: boolean } | null>(
    null,
  );
  const dragged = useRef(false);
  const touched = useRef(false);
  const frame = useRef(0);
  const rested = useRef(onRest);
  rested.current = onRest;

  const show = useCallback((deg: number) => {
    now.current = deg;
    setAngle(wrap(deg));
  }, []);

  const glideTo = (target: number, ms = 420) => {
    cancelAnimationFrame(frame.current);
    const from = now.current;
    if (still() || from === target) {
      show(target);
      rested.current?.(wrap(target));
      return;
    }
    const begin = performance.now();
    const step = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - begin) / ms));
      show(from + (target - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame.current = requestAnimationFrame(step);
      else rested.current?.(wrap(target));
    };
    frame.current = requestAnimationFrame(step);
  };

  const settle = (deg: number) => {
    const unit = stops > 0 ? 360 / stops : 0;
    glideTo(unit ? Math.round((deg - initial) / unit) * unit + initial : deg);
  };

  // The hint: one small swing, the first time it is properly in view and nobody has touched it.
  useEffect(() => {
    const el = root.current;
    if (!el || !hint || still()) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        if (touched.current) return;
        const from = now.current;
        const begin = performance.now();
        const swing = (time: number) => {
          const t = Math.min(1, Math.max(0, (time - begin) / 1400));
          show(from + hint * Math.sin(t * Math.PI * 2) * (1 - t));
          if (t < 1) frame.current = requestAnimationFrame(swing);
          else show(from);
        };
        frame.current = requestAnimationFrame(swing);
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [hint, show]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(frame.current);
    touched.current = true;
    dragged.current = false;
    press.current = { x: e.clientX, t: e.timeStamp, v: 0, from: e.clientX, dragging: false };
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p) return;
    if (!p.dragging) {
      if (Math.abs(e.clientX - p.from) < SLOP) return;
      p.dragging = true;
      dragged.current = true;
      p.x = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
      setHeld(true);
    }
    const turned = ((e.clientX - p.x) / e.currentTarget.offsetWidth) * sweep;
    p.v = turned / Math.max(1, e.timeStamp - p.t);
    p.x = e.clientX;
    p.t = e.timeStamp;
    show(now.current + turned);
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    press.current = null;
    if (!p) return;
    setHeld(false);
    if (!p.dragging) {
      settle(now.current);
      return;
    }
    // Held still before letting go: it stays where it was put.
    let v = e.timeStamp - p.t > 80 || still() ? 0 : p.v;
    let before = performance.now();
    const coast = (time: number) => {
      const ms = Math.min(32, Math.max(0, time - before));
      before = time;
      v *= glide ** (ms / 16);
      if (Math.abs(v) < 0.02) {
        settle(now.current);
        return;
      }
      show(now.current + v * ms);
      frame.current = requestAnimationFrame(coast);
    };
    frame.current = requestAnimationFrame(coast);
  };

  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!way) return;
    e.preventDefault();
    touched.current = true;
    const unit = stops > 0 ? 360 / stops : 15;
    const from =
      stops > 0 ? Math.round((now.current - initial) / unit) * unit + initial : now.current;
    glideTo(from + way * unit, 260);
  };

  const shown = Math.round(angle) % 360;
  return (
    <div
      ref={root}
      className={`drape-turn ${className}`}
      data-held={held || undefined}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={shown}
      aria-valuetext={describe?.(angle) ?? `${shown}°`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={(e) => {
        // The click that ends a drag is not a click on whatever is under the pointer.
        if (!dragged.current) return;
        dragged.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onKeyDown={key}
    >
      <style href="drapeui-turn-object" precedence="drapeui">
        {css}
      </style>
      {children(angle)}
    </div>
  );
}

/**
 * Places a mark on a round, upright object as it turns. `at` is where the mark sits around the
 * object in degrees; `radius` is the object's half-width at that height. Draw the mark at `x`,
 * squeeze it sideways by `squeeze`, and skip it when `front` is false.
 */
export function onSurface(angle: number, at: number, radius: number) {
  const a = ((at + angle) * Math.PI) / 180;
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return { x: round(Math.sin(a) * radius), squeeze: round(Math.cos(a)), front: Math.cos(a) > 0.02 };
}
