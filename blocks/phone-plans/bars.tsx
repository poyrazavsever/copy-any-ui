"use client";

import { useEffect, useRef } from "react";
import s from "./phone-plans.module.css";
import { DATA } from "./plan";

const BARS = [0.2, 0.38, 0.57, 0.78, 1];

/** How much of each bar is lit for a step on the data slider: one bar at least, five at the top. */
const targets = (data: number) => {
  const lit = 1 + (data / (DATA.length - 1)) * 4;
  return BARS.map((_, index) => Math.min(1, Math.max(0, lit - index)));
};

/** Signal bars on springs. Each one is a little slower than the one before it. */
export function Bars({ data }: { data: number }) {
  const box = useRef<HTMLDivElement>(null);
  const state = useRef({ frame: 0, bars: targets(data).map((at) => ({ at, speed: 0 })) });
  const first = useRef(targets(data));

  useEffect(() => {
    const spring = state.current;
    const goal = targets(data);
    const fills = [...(box.current?.querySelectorAll<HTMLElement>("i") ?? [])];
    const paint = () =>
      fills.forEach((fill, index) => {
        fill.style.transform = `scaleY(${Math.max(0, spring.bars[index].at)})`;
      });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      spring.bars = goal.map((at) => ({ at, speed: 0 }));
      paint();
      return;
    }
    let last = performance.now();
    const step = (now: number) => {
      const time = Math.min(0.032, (now - last) / 1000);
      last = now;
      let moving = false;
      spring.bars.forEach((bar, index) => {
        const stiff = 260 - index * 28;
        bar.speed += ((goal[index] - bar.at) * stiff - bar.speed * 11) * time;
        bar.at += bar.speed * time;
        if (Math.abs(bar.speed) > 0.01 || Math.abs(goal[index] - bar.at) > 0.002) moving = true;
        else {
          bar.at = goal[index];
          bar.speed = 0;
        }
      });
      paint();
      spring.frame = moving ? requestAnimationFrame(step) : 0;
    };
    spring.frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(spring.frame);
  }, [data]);

  return (
    <div className={s.bars} ref={box} aria-hidden="true">
      {BARS.map((height, index) => (
        <span key={height} style={{ height: `${height * 92}%` }}>
          <i style={{ transform: `scaleY(${first.current[index]})` }} />
        </span>
      ))}
    </div>
  );
}
