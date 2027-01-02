"use client";

import { useEffect, useRef } from "react";
import { draw, type FigureName } from "./figures";
import s from "./treatment-cards.module.css";

const STIFFNESS = 46;
const DAMPING = 10.5;

/** Draws one body part and moves it on a spring whenever its panel opens or closes. */
export function Figure({ name, open }: { name: FigureName; open: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const state = useRef({ pose: open ? 1 : 0, speed: 0 });
  const first = useRef(draw(name, open ? 1 : 0)).current;

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const now = state.current;
    const goal = open ? 1 : 0;
    const paint = () => {
      const { lines, spot } = draw(name, now.pose);
      el.querySelectorAll("path").forEach((path, i) => {
        path.setAttribute("d", lines[i]);
      });
      el.querySelector("circle")?.setAttribute("cx", spot[0].toFixed(1));
      el.querySelector("circle")?.setAttribute("cy", spot[1].toFixed(1));
    };
    if (now.pose === goal && now.speed === 0) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.pose = goal;
      now.speed = 0;
      paint();
      return;
    }
    let frame = 0;
    let last = 0;
    const step = (time: number) => {
      let left = last ? Math.min(0.05, (time - last) / 1000) : 0.016;
      last = time;
      while (left > 0) {
        const dt = Math.min(left, 0.008);
        now.speed += ((goal - now.pose) * STIFFNESS - now.speed * DAMPING) * dt;
        now.pose += now.speed * dt;
        left -= dt;
      }
      if (Math.abs(goal - now.pose) < 0.0008 && Math.abs(now.speed) < 0.004) {
        now.pose = goal;
        now.speed = 0;
        paint();
        return;
      }
      paint();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [name, open]);

  return (
    <svg ref={svg} className={s.figure} viewBox="0 0 300 480" aria-hidden="true">
      <circle cx={first.spot[0].toFixed(1)} cy={first.spot[1].toFixed(1)} r="36" />
      {first.lines.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
