"use client";

import { useEffect, useRef } from "react";
import s from "./clinic-physio.module.css";
import { PLACES, type PlaceId } from "./physio";
import { outline, POSE_KEYS, POSES, type Pose, solve, VIEW } from "./rig";

const START: PlaceId = "back";
const first = solve(POSES[START]);
const FIRST_PATH = outline(first.limbs);
const left = (x: number) => `${((x / VIEW.w) * 100).toFixed(2)}%`;
const top = (y: number) => `${((y / VIEW.h) * 100).toFixed(2)}%`;

/** The turn leads, the spine follows, arms and head arrive last. Values are spring speeds. */
const speed = (key: keyof Pose) =>
  key === "yaw" ? 7.2 : key === "lean" || key === "side" ? 6 : key[0] === "l" ? 5.6 : 5.2;
const DAMPING = 0.86;

/** The standing figure. It turns and leans to the picked place; a new pick takes over mid-way. */
export function Body({ place, onPick }: { place: PlaceId; onPick: (place: PlaceId) => void }) {
  const path = useRef<SVGPathElement>(null);
  const dots = useRef(new Map<PlaceId, HTMLButtonElement>());
  const now = useRef<Pose>({ ...POSES[START] });
  const pace = useRef<Partial<Pose>>({});

  useEffect(() => {
    const goal = POSES[place];
    const draw = () => {
      const { limbs, dots: spots } = solve(now.current);
      path.current?.setAttribute("d", outline(limbs));
      for (const [id, dot] of dots.current) {
        dot.style.left = left(spots[id][0]);
        dot.style.top = top(spots[id][1]);
      }
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = { ...goal };
      pace.current = {};
      draw();
      return;
    }
    let frame = 0;
    let last = 0;
    const step = (time: number) => {
      const dt = Math.min(0.034, last ? (time - last) / 1000 : 0.016);
      last = time;
      let moving = false;
      for (const key of POSE_KEYS) {
        const w = speed(key);
        const gap = goal[key] - now.current[key];
        const v =
          (pace.current[key] ?? 0) +
          (gap * w * w - (pace.current[key] ?? 0) * 2 * DAMPING * w) * dt;
        now.current[key] += v * dt;
        pace.current[key] = v;
        if (Math.abs(gap) > 0.05 || Math.abs(v) > 0.2) moving = true;
      }
      if (!moving) {
        now.current = { ...goal };
        pace.current = {};
      }
      draw();
      if (moving) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [place]);

  return (
    <div className={s.stage}>
      <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true">
        <ellipse className={s.floor} cx={VIEW.cx} cy={VIEW.floor - 4} rx="150" ry="15" />
        <path ref={path} className={s.figure} d={FIRST_PATH} fillRule="evenodd" />
      </svg>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid over the drawing */}
      <div role="group" aria-label="Points on the figure">
        {PLACES.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            className={s.dot}
            aria-label={name}
            aria-pressed={place === id}
            onClick={() => onPick(id)}
            ref={(node) => {
              if (node) dots.current.set(id, node);
              else dots.current.delete(id);
            }}
            style={{ left: left(first.dots[id][0]), top: top(first.dots[id][1]) }}
          >
            <span aria-hidden="true">{name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
