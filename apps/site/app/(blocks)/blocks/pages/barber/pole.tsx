"use client";

import { useEffect, useRef } from "react";
import s from "./barber.module.css";

const W = 44;
const TURN = 132; // height of one full turn of the stripes

/** One stripe wound round a cylinder: seen from the front, its edges follow an arcsine. */
function stripe(from: number, size: number) {
  const edge = (y0: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const x = i / 12;
      const y = y0 - (Math.asin(x * 2 - 1) / Math.PI) * (TURN / 2);
      return `${(x * W).toFixed(1)} ${y.toFixed(1)}`;
    });
  return `M${edge(from).join("L")}L${edge(from + size)
    .reverse()
    .join("L")}Z`;
}

const bands = [
  { fill: "var(--page-pole-red)", at: 0, size: 34 },
  { fill: "var(--page-panel)", at: 66, size: 34 },
];
const TURNS = Array.from({ length: 29 }, (_, i) => i - 1);

/** The shop pole. It turns slowly by itself and winds up with the speed of the scroll. */
export function Pole() {
  const drum = useRef<SVGGElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = performance.now();
    let y = scrollY;
    let speed = 0;
    let at = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const target = dt > 0 ? (scrollY - y) / dt : 0;
      y = scrollY;
      // Winds up fast and runs down slowly, like something with weight.
      const rate = Math.abs(target) > Math.abs(speed) ? 9 : 1.6;
      speed += (target - speed) * Math.min(1, rate * dt);
      const v = 26 + Math.max(-1500, Math.min(1500, speed * 0.7));
      at = (((at + v * dt) % TURN) + TURN) % TURN;
      drum.current?.setAttribute("transform", `translate(0 ${(-at).toFixed(2)})`);
      frame = requestAnimationFrame(tick);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (!document.hidden) frame = requestAnimationFrame(tick);
    };
    play();
    document.addEventListener("visibilitychange", play);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", play);
    };
  }, []);

  return (
    <div className={s.pole} aria-hidden="true">
      <span className={s.ball} />
      <span className={s.cap} />
      <div className={s.glass}>
        <svg width={W} height={3500} viewBox={`0 0 ${W} 3500`} aria-hidden="true">
          <g ref={drum}>
            {TURNS.map((t) =>
              bands.map((b) => (
                <path key={`${t}-${b.at}`} fill={b.fill} d={stripe(t * TURN + b.at, b.size)} />
              )),
            )}
          </g>
        </svg>
      </div>
      <span className={s.cap} />
    </div>
  );
}
