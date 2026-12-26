"use client";

import { useLayoutEffect, useRef } from "react";
import { Envelope } from "./envelope";
import s from "./inbox-holes.module.css";
import type { Letter } from "./post";

export type Spot = { x: number; y: number; w: number; r: number };
export type Trip = {
  letter: Letter;
  from: Spot;
  /** Speed of the hand at release, in pixels per millisecond. */
  v: { x: number; y: number };
  delay: number;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** The way through the air: starts with the speed of the hand and drops into the hole from above. */
function path(from: Spot, to: Spot, v: Trip["v"], ms: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const far = Math.hypot(dx, dy);
  const speed = Math.hypot(v.x, v.y);
  const keep = speed ? Math.min(1, (far * 2.2) / (speed * ms)) : 0;
  // A letter that was only told where to go is tossed up a little by itself.
  const m0 =
    speed > 0.2 ? { x: v.x * ms * keep, y: v.y * ms * keep } : { x: dx * 0.5, y: dy * 0.5 - 420 };
  const m1 = { x: dx * 0.12, y: 260 };
  const side = dx + v.x * 200 < 0 ? -1 : 1;
  return Array.from({ length: 31 }, (_, i) => {
    const t = i / 30;
    const t2 = t * t;
    const t3 = t2 * t;
    const h = (a: number, b: number, p: number, q: number) =>
      (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * p + (3 * t2 - 2 * t3) * b + (t3 - t2) * q;
    const x = h(from.x, to.x, m0.x, m1.x);
    const y = h(from.y, to.y, m0.y, m1.y);
    const e = smooth(t);
    const k = mix(1, to.w / from.w, e) + 0.1 * Math.sin(Math.PI * t);
    const z = mix(from.r, to.r, e) + side * 16 * Math.sin(Math.PI * t);
    return {
      transform: `translate(${x}px, ${y}px) translate(-50%, -50%) perspective(1100px) scale(${k}) rotateZ(${z}deg) rotateY(${side * 360 * smooth(Math.min(1, t * 1.06))}deg)`,
    };
  });
}

type Props = {
  trip: Trip;
  /** Answers with the place of the waiting, still hidden letter in its hole. */
  aim: (id: string) => Spot | null;
  onLand: (id: string) => void;
};

export function Flight({ trip, aim, onLand }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const land = useRef(onLand);
  land.current = onLand;
  const start = useRef(trip);
  const look = useRef(aim);

  useLayoutEffect(() => {
    const { letter, from, v, delay } = start.current;
    const to = look.current(letter.id);
    if (!el.current || !to) {
      land.current(letter.id);
      return;
    }
    const far = Math.hypot(to.x - from.x, to.y - from.y);
    const hurry = Math.max(0.72, 1 - Math.hypot(v.x, v.y) * 0.1);
    const ms = Math.min(860, 480 + far * 0.36) * hurry;
    const run = el.current.animate(path(from, to, v, ms), { duration: ms, delay, fill: "both" });
    let live = true;
    run.finished.then(
      () => live && land.current(letter.id),
      () => {},
    );
    return () => {
      live = false;
      run.cancel();
    };
  }, []);

  return (
    <div
      ref={el}
      className={s.flight}
      style={{
        width: trip.from.w,
        fontSize: trip.from.w / 16,
        transform: `translate(${trip.from.x}px, ${trip.from.y}px) translate(-50%, -50%) rotate(${trip.from.r}deg)`,
      }}
      aria-hidden="true"
    >
      <Envelope letter={trip.letter} />
    </div>
  );
}
