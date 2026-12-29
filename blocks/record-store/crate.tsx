"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { Cover } from "./covers";
import s from "./record-store.module.css";
import { sleeves } from "./shop";

/** Radians. A flipped sleeve comes to rest leaning on the front board. */
const REST = 1.15;
const HAND = 74;

type Body = { angle: number; spin: number; lift: number; rise: number; wait: number };

const last = sleeves.length - 1;
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

function pose(k: number, angle: number, lift: number) {
  const y = (lift * 0.5).toFixed(4);
  const deg = ((-angle * 180) / Math.PI).toFixed(2);
  return `translate3d(calc(var(--dx) * ${k}), calc(var(--dy) * ${-k} - var(--s) * ${y}), 0) perspective(calc(var(--s) * 11)) rotateX(${deg}deg)`;
}

const bodyAt = (k: number, current: number): Body => ({
  angle: k < current ? REST : 0,
  spin: 0,
  lift: k === current ? 1 : 0,
  rise: 0,
  wait: 0,
});

type CrateProps = { current: number; start: number; onChange: (index: number) => void };

export function Crate({ current, start, onChange }: CrateProps) {
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const shades = useRef<(HTMLSpanElement | null)[]>([]);
  const bodies = useRef<Body[]>(sleeves.map((_, k) => bodyAt(k, start)));
  const goal = useRef(start);
  const held = useRef<{ index: number; angle: number } | null>(null);
  const drag = useRef<{ x: number; y: number; from: number; hit: number; moved: boolean } | null>(
    null,
  );
  const frame = useRef(0);
  const before = useRef(0);

  const paint = useCallback((k: number) => {
    const body = bodies.current[k];
    const item = items.current[k];
    const shade = shades.current[k];
    if (item) item.style.transform = pose(k, body.angle, body.lift);
    if (shade) shade.style.opacity = String(clamp(body.angle * 0.42, 0, 0.5));
  }, []);

  const tick = useCallback(
    (now: number) => {
      const passed = Math.min(0.034, (now - before.current) / 1000 || 0.016);
      before.current = now;
      const all = bodies.current;
      let busy = false;
      const steps = 4;
      const dt = passed / steps;

      for (let k = 0; k < all.length; k++) {
        const b = all[k];
        const fallen = k < goal.current;
        const inHand = held.current?.index === k;
        const clear = (k === 0 || all[k - 1].angle > 0.55) && b.angle < 0.3;
        const high = k === goal.current && clear ? 1 : 0;

        for (let i = 0; i < steps; i++) {
          if (b.wait > 0) {
            b.wait -= dt;
          } else if (inHand) {
            const target = held.current?.angle ?? 0;
            b.spin += ((target - b.angle) * 420 - b.spin * 38) * dt;
            b.angle += b.spin * dt;
          } else if (fallen) {
            // A push gets it past the balance point, its own weight does the rest.
            if (b.angle < 0.12 && b.spin < 1.6) b.spin = 1.6;
            b.spin += 27 * Math.sin(b.angle + 0.1) * dt;
            b.angle += b.spin * dt;
            if (b.angle > REST) {
              b.angle = REST;
              b.spin = b.spin > 0.9 ? -b.spin * 0.24 : 0;
            }
          } else {
            b.spin += (-b.angle * 110 - b.spin * 17) * dt;
            b.angle += b.spin * dt;
          }
          b.rise += ((high - b.lift) * 150 - b.rise * 19) * dt;
          b.lift += b.rise * dt;
        }

        const angleGoal = inHand ? (held.current?.angle ?? 0) : fallen ? REST : 0;
        const still =
          b.wait <= 0 &&
          Math.abs(b.angle - angleGoal) < 0.002 &&
          Math.abs(b.spin) < 0.02 &&
          Math.abs(b.lift - high) < 0.001 &&
          Math.abs(b.rise) < 0.01;
        if (still) {
          b.angle = angleGoal;
          b.lift = high;
          b.spin = 0;
          b.rise = 0;
        } else {
          busy = true;
        }
        paint(k);
      }
      frame.current = busy ? requestAnimationFrame(tick) : 0;
    },
    [paint],
  );

  const wake = useCallback(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bodies.current = sleeves.map((_, k) => bodyAt(k, goal.current));
      sleeves.forEach((_, k) => {
        paint(k);
      });
      return;
    }
    if (frame.current) return;
    before.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  }, [paint, tick]);

  useEffect(() => {
    const from = goal.current;
    if (from === current) return;
    goal.current = current;
    // A long jump runs through the crate one sleeve after another.
    const way = Math.abs(current - from);
    const gap = Math.min(0.07, 0.42 / way);
    for (let n = 1; n < way; n++) {
      const k = current > from ? from + n : from - 1 - n;
      bodies.current[k].wait = n * gap;
    }
    wake();
  }, [current, wake]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const sleeve = (e.target as Element).closest<HTMLElement>("[data-k]");
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      from: current,
      hit: sleeve ? Number(sleeve.dataset.k) : -1,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const down = e.pointerType === "mouse" ? e.clientY - d.y : 0;
    const way = d.x - e.clientX + down;
    if (!d.moved && Math.abs(way) < 6) return;
    d.moved = true;
    const place = clamp(d.from + way / HAND, 0, last);
    const near = Math.round(place);
    // Below the halfway mark the sleeve is in your hand; above it, it falls.
    const lean = place - near;
    held.current = lean > 0 ? { index: near, angle: lean * 1.1 } : null;
    if (near !== current) onChange(near);
    wake();
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    held.current = null;
    if (d && !d.moved && d.hit >= 0) {
      onChange(d.hit === current ? Math.min(last, current + 1) : d.hit);
    }
    wake();
  };

  const onPointerCancel = () => {
    drag.current = null;
    held.current = null;
    wake();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const to = {
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      PageUp: current + 4,
      PageDown: current - 4,
      Home: 0,
      End: last,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onChange(clamp(to, 0, last));
  };

  const now = sleeves[current];
  return (
    <div
      className={s.crate}
      role="slider"
      tabIndex={0}
      aria-label="Records in the crate"
      aria-valuemin={1}
      aria-valuemax={sleeves.length}
      aria-valuenow={current + 1}
      aria-valuetext={`${now.band}, ${now.title}`}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <span className={s.crateBack} aria-hidden="true" />
      <span className={s.crateInside} aria-hidden="true" />
      <div className={s.sleeves} aria-hidden="true">
        {sleeves.map((sleeve, k) => {
          const body = bodyAt(k, start);
          return (
            <div
              key={sleeve.id}
              ref={(node) => {
                items.current[k] = node;
              }}
              data-k={k}
              className={s.sleeve}
              style={
                {
                  zIndex: sleeves.length - k,
                  transform: pose(k, body.angle, body.lift),
                } as CSSProperties
              }
            >
              <Cover id={sleeve.id} />
              <span
                ref={(node) => {
                  shades.current[k] = node;
                }}
                className={s.shade}
                style={{ opacity: clamp(body.angle * 0.42, 0, 0.5) }}
              />
            </div>
          );
        })}
      </div>
      <span className={s.crateSide} aria-hidden="true" />
      <span className={s.crateFront} aria-hidden="true">
        <i />
        <b>Leadout</b>
      </span>
    </div>
  );
}
