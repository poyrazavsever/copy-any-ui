"use client";

import { useEffect, useRef } from "react";
import s from "./pricing-gym.module.css";

/** Real plates: 450, 400, 325, 230 and 190 mm across, with their weight in kg. */
const plates = [
  { r: 150, thick: 32, kg: 20 },
  { r: 133, thick: 28, kg: 15 },
  { r: 108, thick: 24, kg: 10 },
  { r: 77, thick: 19, kg: 5 },
  { r: 63, thick: 14, kg: 2.5 },
];
const gap = 5;
const collar = 128;
const end = 690;
const middle = 166;

/** Where each plate rests: pushed to the collar, or waiting at the free end. */
function rest(count: number) {
  let left = collar + 12;
  const spots: number[] = [];
  plates.forEach((p, i) => {
    if (i < count) {
      spots.push(left);
      left += p.thick + gap;
    }
  });
  let right = end - 62;
  for (let i = plates.length - 1; i >= count; i--) {
    right -= plates[i].thick + gap;
    spots[i] = right;
  }
  const bend = plates.slice(0, count).reduce((sum, p) => sum + p.kg, 0) * 0.5;
  return [...spots, bend];
}

const drop = (x: number, bend: number) => bend * (Math.max(0, x - 40) / (end - 40)) ** 2;
const along = (from: number, bend: number) => {
  const points = [];
  for (let i = 0; i <= 12; i++) {
    const x = from + ((end - from) * i) / 12;
    points.push(`${x.toFixed(1)} ${(middle + drop(x, bend)).toFixed(2)}`);
  }
  return `M${points.join("L")}`;
};
const place = (x: number, bend: number) => {
  const slope = (Math.atan((2 * bend * Math.max(0, x - 40)) / (end - 40) ** 2) * 180) / Math.PI;
  return `translate(${x.toFixed(2)} ${(middle + drop(x, bend)).toFixed(2)}) rotate(${slope.toFixed(2)})`;
};

export function Plates({ count, onPick }: { count: number; onPick: (n: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const now = useRef(rest(count));
  const speed = useRef(now.current.map(() => 0));
  const first = useRef(rest(count)).current;

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const groups = [...root.querySelectorAll<SVGGElement>("[data-plate]")];
    const sleeves = [...root.querySelectorAll<SVGPathElement>("[data-sleeve]")];
    const cap = root.querySelector<SVGGElement>("[data-cap]");
    const goal = rest(count);
    const draw = () => {
      const bend = now.current[plates.length];
      groups.forEach((g, i) => {
        g.setAttribute("transform", place(now.current[i], bend));
      });
      sleeves.forEach((p) => {
        const i = Number(p.dataset.sleeve);
        p.setAttribute("d", along(i < 0 ? collar : now.current[i] + plates[i].thick, bend));
      });
      cap?.setAttribute("transform", place(end, bend));
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = goal;
      draw();
      return;
    }
    let frame = 0;
    let before = performance.now();
    const step = (time: number) => {
      let left = Math.min(0.05, Math.max(0, (time - before) / 1000));
      before = time;
      while (left > 0) {
        const dt = Math.min(left, 0.008);
        left -= dt;
        goal.forEach((to, i) => {
          const bar = i === plates.length;
          const pull = (to - now.current[i]) * (bar ? 190 : 130);
          speed.current[i] += (pull - speed.current[i] * (bar ? 7 : 21)) * dt;
          now.current[i] += speed.current[i] * dt;
        });
        // Plates are solid: a moving one never passes through its neighbour.
        for (let i = 1; i < plates.length; i++) {
          const least = now.current[i - 1] + plates[i - 1].thick + 1;
          if (now.current[i] < least) now.current[i] = least;
        }
      }
      const calm = goal.every(
        (to, i) => Math.abs(to - now.current[i]) < 0.05 && Math.abs(speed.current[i]) < 0.4,
      );
      if (calm) now.current = goal;
      draw();
      if (!calm) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [count]);

  const bend = first[plates.length];
  return (
    <svg ref={svg} className={s.plates} viewBox="0 0 720 340" aria-hidden="true">
      <path className={s.shaft} d={`M-1400 ${middle}H${collar}`} />
      <path className={s.sleeve} data-sleeve="-1" d={along(collar, bend)} />
      <path className={s.collar} d={`M${collar - 10} ${middle - 21}h16v42h-16z`} />
      {plates.map((p, i) => {
        const rx = p.r * 0.27;
        return (
          <g key={p.r}>
            <g
              className={s.plate}
              data-plate={i}
              data-on={i < count}
              transform={place(first[i], bend)}
              onPointerDown={() => onPick(i < count ? Math.max(1, i) : i + 1)}
            >
              <path
                className={s.rim}
                d={`M0 ${-p.r}A${rx} ${p.r} 0 0 0 0 ${p.r}H${p.thick}V${-p.r}z`}
              />
              <ellipse className={s.face} cx={p.thick} rx={rx} ry={p.r} />
              <ellipse className={s.dish} cx={p.thick} rx={rx * 0.8} ry={p.r * 0.8} />
              <ellipse className={s.hub} cx={p.thick} rx="8" ry="24" />
            </g>
            <path className={s.sleeve} data-sleeve={i} d={along(first[i] + p.thick, bend)} />
          </g>
        );
      })}
      <g data-cap="" transform={place(end, bend)}>
        <ellipse className={s.cap} rx="4" ry="11" />
      </g>
    </svg>
  );
}
