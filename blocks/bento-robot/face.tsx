"use client";

import { useEffect, useRef } from "react";
import s from "./bento-robot.module.css";
import { type Mood, moods, order, outline } from "./moods";

const keys = ["wide", "tall", "bend", "slant"] as const;
type Eye = Record<(typeof keys)[number], number>;
const shape = (m: Mood): Eye => {
  const { wide, tall, bend, slant } = moods[m];
  return { wide, tall, bend, slant };
};
const SCALE = 430;

/** The face from close by. The eyes flow from one mood into the next. */
export function Face({ mood, onMood }: { mood: Mood; onMood: (m: Mood) => void }) {
  const box = useRef<SVGGElement>(null);
  const at = useRef(shape(mood));

  useEffect(() => {
    const to = shape(mood);
    const eyes = [...(box.current?.children ?? [])];
    const draw = () =>
      eyes.forEach((e, i) => {
        e.setAttribute("d", outline(at.current, i ? 1 : -1, SCALE));
      });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      at.current = to;
      draw();
      return;
    }
    const speed = { wide: 0, tall: 0, bend: 0, slant: 0 };
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      let moving = false;
      for (const k of keys) {
        speed[k] += ((to[k] - at.current[k]) * 280 - speed[k] * 22) * dt;
        at.current[k] += speed[k] * dt;
        const unit = k === "bend" ? 60 : 1;
        if (Math.abs(to[k] - at.current[k]) + Math.abs(speed[k]) * 0.1 > 0.0004 * unit)
          moving = true;
      }
      draw();
      if (moving) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [mood]);

  return (
    <>
      <svg className={s.eyes} viewBox="-130 -60 260 120" aria-hidden="true">
        <g ref={box}>
          <path transform="translate(-68 0)" d={outline(shape("calm"), -1, SCALE)} />
          <path transform="translate(68 0)" d={outline(shape("calm"), 1, SCALE)} />
        </g>
      </svg>
      <fieldset className={s.moods}>
        <legend>Mood</legend>
        {order.map((m) => (
          <label key={m}>
            <input type="radio" name="mood" checked={m === mood} onChange={() => onMood(m)} />
            <span>{moods[m].name}</span>
          </label>
        ))}
      </fieldset>
    </>
  );
}
