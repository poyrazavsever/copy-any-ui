"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { earPath, earX, FACES, type Face, headPath } from "./faces";
import { FRAMES, templePath, widthOf } from "./frames";
import { Front } from "./glasses";
import s from "./optician-frames.module.css";
import { useShop } from "./state";

/** How far the glasses are lifted, and where they rest, in millimetres. */
const RAISED = 42;
const SEAT = 4;
const SIDES = [-1, 1] as const;

type Spring = { x: number; v: number };
function pull(o: Spring, to: number, stiffness: number, damping: number, dt: number) {
  o.v += (stiffness * (to - o.x) - damping * o.v) * dt;
  o.x += o.v * dt;
}
const still = (): { lift: Spring; open: Spring } => ({
  lift: { x: 0, v: 0 },
  open: { x: 1, v: 0 },
});
const copy = (f: Face) => f.points.map(([x, y]): [number, number] => [x, y]);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const START = {
  head: headPath(FACES[0].points),
  ears: SIDES.map((side) => earPath(FACES[0].points, side)),
  temples: SIDES.map((side) => templePath(FRAMES[0], side, 1, earX(FACES[0].points))),
};

/** The head and the glasses on it. A new frame lifts the old pair off and folds it, then unfolds and settles. */
export function FaceStage() {
  const { frame, colour, face } = useShop();
  const [shown, setShown] = useState(frame);
  const head = useRef<SVGPathElement>(null);
  const ears = useRef<(SVGPathElement | null)[]>([]);
  const temples = useRef<(SVGPathElement | null)[]>([]);
  const pair = useRef<SVGGElement>(null);
  const shade = useRef<SVGGElement>(null);
  const clip = useRef<SVGPathElement>(null);
  const motion = useRef({
    ...still(),
    points: copy(FACES[0]),
    leaving: false,
    raf: 0,
    last: 0,
    want: frame,
    shown: frame,
    face,
  });

  const draw = useCallback(() => {
    const { lift, open, points, shown: f } = motion.current;
    const d = headPath(points);
    head.current?.setAttribute("d", d);
    clip.current?.setAttribute("d", d);
    SIDES.forEach((side, i) => {
      ears.current[i]?.setAttribute("d", earPath(points, side));
      temples.current[i]?.setAttribute("d", templePath(f, side, open.x, earX(points)));
    });
    const up = Math.max(0, lift.x);
    const y = SEAT - lift.x * RAISED;
    const grow = (1 + up * 0.06).toFixed(4);
    pair.current?.setAttribute("transform", `translate(0 ${y.toFixed(2)}) scale(${grow})`);
    shade.current?.setAttribute(
      "transform",
      `translate(0 ${(y + 3.4 + up * 14).toFixed(2)}) scale(${grow})`,
    );
  }, []);

  const run = useCallback(() => {
    const o = motion.current;
    if (o.raf) return;
    o.last = performance.now();
    const tick = (now: number) => {
      const passed = Math.min(0.05, Math.max(0, (now - o.last) / 1000));
      o.last = now;
      for (let left = passed; left > 0; left -= 1 / 240) {
        const dt = Math.min(left, 1 / 240);
        if (o.leaving) {
          pull(o.lift, 1.08, 210, 27, dt);
          pull(o.open, 0, 190, 27, dt);
          if (o.lift.x > 0.92 && o.open.x < 0.12) {
            o.leaving = false;
            o.shown = o.want;
            setShown(o.want);
          }
        } else {
          // The frame waits until its temples are most of the way round, then comes down.
          pull(o.open, 1, 85, 17, dt);
          if (o.open.x > 0.62) pull(o.lift, 0, 120, 14.5, dt);
          else pull(o.lift, 1, 120, 22, dt);
        }
      }
      const rest = (s: Spring, at: number) => Math.abs(s.x - at) + Math.abs(s.v) < 0.003;
      let moving = o.leaving || !rest(o.lift, 0) || !rest(o.open, 1);
      const ease = 1 - Math.exp(-passed * 11);
      for (const [i, p] of o.points.entries()) {
        const to = o.face.points[i];
        p[0] += (to[0] - p[0]) * ease;
        p[1] += (to[1] - p[1]) * ease;
        if (Math.abs(to[0] - p[0]) + Math.abs(to[1] - p[1]) > 0.05) moving = true;
      }
      if (!moving) Object.assign(o, still(), { points: copy(o.face) });
      draw();
      o.raf = moving ? requestAnimationFrame(tick) : 0;
    };
    o.raf = requestAnimationFrame(tick);
  }, [draw]);

  useEffect(() => {
    const o = motion.current;
    const other = o.want !== frame;
    if (!other && o.face === face) return;
    o.want = frame;
    o.face = face;
    if (calm()) {
      cancelAnimationFrame(o.raf);
      Object.assign(o, still(), { raf: 0, leaving: false, shown: frame, points: copy(face) });
      setShown(frame);
      draw();
      return;
    }
    if (other) o.leaving = true;
    run();
  }, [frame, face, run, draw]);

  // Once, after the page has been seen at rest: off and on again.
  useEffect(() => {
    const o = motion.current;
    const timer = setTimeout(() => {
      if (calm() || scrollY > 200) return;
      o.leaving = true;
      run();
    }, 900);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(o.raf);
      o.raf = 0;
    };
  }, [run]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new frame needs its temples drawn before it is painted
  useLayoutEffect(draw, [shown, draw]);

  return (
    <svg
      className={s.stage}
      viewBox="-90 -66 180 196"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={`${frame.name} in ${colour.name}, ${widthOf(frame)} mm wide, on a drawn ${face.name.toLowerCase()} face`}
    >
      <defs>
        <clipPath id="optician-head">
          <path ref={clip} d={START.head} />
        </clipPath>
      </defs>
      <g className={s.headLine}>
        <path d="M-44 60V150H44V60Z" className={s.neck} />
        {SIDES.map((side, i) => (
          <path
            key={side}
            ref={(e) => {
              ears.current[i] = e;
            }}
            d={START.ears[i]}
          />
        ))}
        <path ref={head} d={START.head} />
      </g>
      <g clipPath="url(#optician-head)">
        <g ref={shade} transform={`translate(0 ${SEAT + 3.4})`} className={s.shade}>
          <Front frame={shown} fill="currentColor" dark="currentColor" glass={false} />
        </g>
      </g>
      <g ref={pair} transform={`translate(0 ${SEAT})`} className={s.pair}>
        {SIDES.map((side, i) => (
          <path
            key={side}
            ref={(e) => {
              temples.current[i] = e;
            }}
            d={START.temples[i]}
            fill="none"
            stroke={colour.dark}
            strokeWidth={shown.pads ? 2 : 4.4}
            strokeLinejoin="round"
          />
        ))}
        <Front frame={shown} fill={colour.fill} dark={colour.dark} />
      </g>
    </svg>
  );
}
