import { type PointerEvent, type RefObject, useCallback, useEffect, useRef, useState } from "react";

/** Friction of the free ring, per second. Higher stops sooner. */
const FRICTION = 2.6;
/** Below this speed (pictures per second) the nearest picture catches the ring. */
const CATCH = 1.7;
const STIFFNESS = 62;
const DAMPING = 12.5;
const MAX_SPEED = 16;
/** Pointer travel before a press becomes a drag. */
const SLOP = 6;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Signed distance from the middle, the short way round. */
const offset = (index: number, at: number, count: number) => {
  const turns = (((index - at + count / 2) % count) + count) % count;
  return turns - count / 2;
};

/** 1 in the middle, 0 from two thirds of a place away. */
const rise = (distance: number) => {
  const t = clamp(1 - Math.abs(distance) / 0.66, 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Turns the ring. `at` is the picture in the middle, as a running number that never wraps.
 * Each picture only gets three numbers (--d, --up, --show); the stylesheet makes the pose of them.
 */
export function useRing(list: RefObject<HTMLDivElement | null>, count: number, start: number) {
  const [active, setActive] = useState(start);
  const ring = useRef({
    at: start,
    speed: 0,
    lift: 1,
    target: start as number | null,
    held: false,
    frame: 0,
    last: 0,
  });
  /** True until just after a drag ends, so that letting go does not count as a click. */
  const wasDragged = useRef(false);
  const press = useRef({ id: -1, x: 0, from: 0, time: 0, lastX: 0, dragged: false });

  const paint = useCallback(() => {
    const { at, lift } = ring.current;
    list.current?.style.setProperty("--lift", lift.toFixed(4));
    [...(list.current?.children ?? [])].forEach((child, index) => {
      const item = child as HTMLElement;
      const d = offset(index, at, count);
      item.style.setProperty("--d", d.toFixed(4));
      item.style.setProperty("--up", (rise(d) * lift).toFixed(4));
      item.style.setProperty("--show", clamp((count / 2 - Math.abs(d)) * 2.4, 0, 1).toFixed(3));
    });
  }, [list, count]);

  const name = useCallback(
    (at: number) => setActive(((Math.round(at) % count) + count) % count),
    [count],
  );

  const tick = useCallback(
    (now: number) => {
      const r = ring.current;
      const total = clamp((now - r.last) / 1000, 0.001, 0.05);
      r.last = now;
      // Small equal steps keep the catch the same at 60 and 144 frames a second.
      const steps = Math.ceil(total / 0.004);
      const dt = total / steps;
      for (let i = 0; i < steps; i++) {
        if (r.held) {
          // A hand that rests without letting go has no speed left to give.
          r.speed *= Math.exp(-9 * dt);
        } else if (r.target === null) {
          r.speed *= Math.exp(-FRICTION * dt);
          r.at += r.speed * dt;
          if (Math.abs(r.speed) < CATCH) r.target = Math.round(r.at + r.speed * 0.22);
        } else {
          r.speed += ((r.target - r.at) * STIFFNESS - r.speed * DAMPING) * dt;
          r.at += r.speed * dt;
        }
        // A fast ring lies flat. It stands its picture up as it slows down.
        const wanted = 1 - clamp((Math.abs(r.speed) - 2) / 4, 0, 1);
        r.lift += (wanted - r.lift) * (1 - Math.exp(-9 * dt));
      }
      if (Math.abs(r.speed) < 3) name(r.target ?? r.at);

      const resting =
        r.target !== null &&
        Math.abs(r.target - r.at) < 0.0006 &&
        Math.abs(r.speed) < 0.004 &&
        r.lift > 0.9995;
      if (resting && !r.held) {
        r.at = r.target as number;
        r.speed = 0;
        r.lift = 1;
        r.frame = 0;
        paint();
        return;
      }
      paint();
      r.frame = requestAnimationFrame(tick);
    },
    [name, paint],
  );

  const wake = useCallback(() => {
    const r = ring.current;
    if (r.frame) return;
    r.last = performance.now();
    r.frame = requestAnimationFrame(tick);
  }, [tick]);

  const settle = useCallback(
    (target: number) => {
      const r = ring.current;
      r.target = target;
      if (!isStill()) return wake();
      cancelAnimationFrame(r.frame);
      Object.assign(r, { at: target, speed: 0, lift: 1, frame: 0 });
      paint();
      name(target);
    },
    [name, paint, wake],
  );

  useEffect(() => {
    const r = ring.current;
    return () => {
      cancelAnimationFrame(r.frame);
      r.frame = 0;
    };
  }, []);

  /** One place on or back. Presses in a row add up. */
  const step = (by: number) => {
    const r = ring.current;
    settle(Math.round(r.target ?? r.at) + by);
  };

  /** Brings one picture to the middle, the short way round. */
  const show = (index: number) => {
    const from = Math.round(ring.current.at);
    settle(from + Math.round(offset(index, from, count)));
  };

  const release = (event: PointerEvent) => {
    const p = press.current;
    if (event.pointerId !== p.id) return;
    p.id = -1;
    const r = ring.current;
    if (!r.held) return;
    setTimeout(() => {
      wasDragged.current = false;
    });
    r.held = false;
    if (isStill()) return settle(Math.round(r.at));
    r.target = null;
    wake();
  };

  const drag = {
    onPointerDown: (event: PointerEvent) => {
      if (press.current.id !== -1 || event.button !== 0) return;
      const now = performance.now();
      press.current = {
        id: event.pointerId,
        x: event.clientX,
        from: ring.current.at,
        time: now,
        lastX: event.clientX,
        dragged: false,
      };
    },
    onPointerMove: (event: PointerEvent) => {
      const p = press.current;
      if (event.pointerId !== p.id) return;
      const r = ring.current;
      if (!p.dragged) {
        if (Math.abs(event.clientX - p.x) < SLOP) return;
        p.dragged = true;
        wasDragged.current = true;
        p.x = event.clientX;
        p.lastX = event.clientX;
        p.time = performance.now();
        p.from = r.at;
        r.held = true;
        r.target = null;
        r.speed = 0;
        event.currentTarget.setPointerCapture(event.pointerId);
        if (!isStill()) wake();
        return;
      }
      const first = list.current?.firstElementChild as HTMLElement | null;
      const place = (first?.offsetWidth ?? 500) * 0.62;
      const now = performance.now();
      const gap = Math.max(now - p.time, 1) / 1000;
      const fresh = (p.lastX - event.clientX) / place / gap;
      const weight = 1 - Math.exp(-gap / 0.04);
      r.speed = clamp(r.speed + (fresh - r.speed) * weight, -MAX_SPEED, MAX_SPEED);
      r.at = p.from + (p.x - event.clientX) / place;
      p.lastX = event.clientX;
      p.time = now;
      if (isStill()) {
        paint();
        name(r.at);
      }
    },
    onPointerUp: release,
    onPointerCancel: release,
  };

  return { active, step, show, drag, wasDragged };
}
