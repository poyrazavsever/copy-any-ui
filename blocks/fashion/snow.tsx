"use client";

import { useEffect, useRef } from "react";
import s from "./fashion.module.css";

const LOOK = [
  { flakes: 0.1, wind: 26, fall: 34, trail: 0.012, haze: 0 },
  { flakes: 0.38, wind: 210, fall: 120, trail: 0.012, haze: 0.05 },
  { flakes: 1, wind: 1150, fall: 330, trail: 0.036, haze: 0.2 },
];

/** Snow over its parent. The wind eases from one weather to the next and gusts on its own. */
export function Snow({ cold, onGust }: { cold: number; onGust?: (g: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const want = useRef(cold);
  want.current = cold;
  const gust = useRef(onGust);
  gust.current = onGust;

  const settle = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const now = { ...LOOK[want.current] };
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let time = 0;
    let flakes: { x: number; y: number; z: number; p: number }[] = [];

    const size = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const d = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = w * d;
      canvas.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(Math.min(620, (w * h) / 1900));
      let seed = 7;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      flakes = Array.from({ length: n }, () => ({
        x: rnd() * w,
        y: rnd() * h,
        z: rnd() ** 2,
        p: rnd() * 6.28,
      }));
      draw(1);
    };
    const draw = (g: number) => {
      c.clearRect(0, 0, w, h);
      if (now.haze > 0.005) {
        c.fillStyle = `rgba(206,226,240,${now.haze * (0.75 + 0.25 * g)})`;
        c.fillRect(0, 0, w, h);
      }
      const shown = flakes.length * now.flakes;
      const vx = now.wind * g;
      c.lineCap = "round";
      c.strokeStyle = "#fff";
      // three depths, one path each
      for (let layer = 0; layer < 3; layer++) {
        c.beginPath();
        for (let i = layer; i < shown; i += 3) {
          const f = flakes[i];
          const k = 0.45 + layer * 0.4;
          const len = now.trail * k;
          c.moveTo(f.x, f.y);
          c.lineTo(f.x - vx * len - 0.1, f.y - now.fall * len);
        }
        c.lineWidth = [1.5, 2.4, 4][layer];
        c.globalAlpha = [0.55, 0.7, 0.8][layer] * (layer === 2 && now.wind > 600 ? 0.6 : 1);
        c.stroke();
      }
      c.globalAlpha = 1;
    };
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      time += dt;
      const to = LOOK[want.current];
      const e = 1 - Math.exp(-dt * 2.6);
      for (const k of Object.keys(now) as (keyof typeof now)[]) now[k] += (to[k] - now[k]) * e;
      const g =
        1 +
        0.34 * Math.sin(time * 0.9) * Math.sin(time * 0.37 + 1) +
        0.16 * Math.sin(time * 2.7 + 2);
      flakes.forEach((f, i) => {
        const k = 0.45 + (i % 3) * 0.4;
        f.x += (now.wind * g * k + Math.sin(time * 1.4 + f.p) * 16) * dt;
        f.y += now.fall * k * dt;
        if (f.y > h + 12) f.y = -12;
        if (f.x > w + 50) f.x = -20;
      });
      draw(g);
      gust.current?.((now.wind / 1150) * g);
      raf = requestAnimationFrame(tick);
    };
    settle.current = () => {
      if (!still.matches) return;
      Object.assign(now, LOOK[want.current]);
      draw(1);
    };
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const run = (on: boolean) => {
      cancelAnimationFrame(raf);
      if (on && !still.matches) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const io = new IntersectionObserver(([e]) => run(e.isIntersecting));
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: with reduced motion each weather is one still frame
  useEffect(() => settle.current(), [cold]);

  return (
    <div className={s.snow} aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
