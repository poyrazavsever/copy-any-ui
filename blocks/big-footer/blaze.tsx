"use client";

import { useEffect, useRef } from "react";
import s from "./big-footer.module.css";

type Tongue = { x: number; h: number; w: number; lean: number; phase: number; speed: number };

const STEPS = 34;
const TAU = Math.PI * 2;
// Repeating heights keep the skyline uneven without any randomness.
const heights = [0.72, 0.4, 1, 0.5, 0.28, 0.86, 0.46, 0.66, 0.34];

/** A row of tongues that leaves the middle free for the cat. */
function plant(width: number, height: number, gap: number, clear: number, seed: number) {
  const row: Tongue[] = [];
  for (const side of [-1, 1]) {
    const start = clear / 2 + gap * 0.35;
    const count = Math.ceil((width / 2 - start) / gap) + 1;
    for (let i = 0; i < count; i++) {
      const out = Math.min(1, (i + 1) / Math.min(3.2, count));
      const k = heights[(i + seed + (side > 0 ? 3 : 0)) % heights.length];
      const h = height * k * (0.38 + 0.62 * out);
      row.push({
        x: width / 2 + side * (start + i * gap),
        h,
        w: gap * (0.5 + k * 0.32),
        lean: -side * (0.1 + k * 0.12),
        phase: i * 2.1 + seed + side,
        speed: 0.46 - k * 0.16,
      });
    }
  }
  return row;
}

/** Outline of one tongue: a spine whose sway travels upward, with a flared foot. */
function trace(path: Path2D, t: Tongue, floor: number, time: number) {
  const right: [number, number][] = [];
  const breathe = 1 + 0.07 * Math.sin(time * 1.7 + t.phase * 3);
  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS;
    const wave = TAU * (u * 0.95 - time * t.speed) + t.phase;
    const x = t.x + t.h * (t.lean * u * u + 0.17 * u * Math.sin(wave));
    const y = floor - t.h * breathe * u;
    const half =
      t.w * (0.56 * (1 - u) ** 0.85 * (1 + 0.42 * u * Math.sin(wave + 1.9)) + 0.62 * (1 - u) ** 10);
    if (i) path.lineTo(x - half, y);
    else path.moveTo(x - half, floor + 40);
    right.push([x + half, y]);
  }
  for (const [x, y] of right.reverse()) path.lineTo(x, y);
  path.lineTo(t.x + t.w * 1.18, floor + 40);
  path.closePath();
}

/** A lick that has torn off a tongue: rises, bends and burns out. */
function spark(path: Path2D, t: Tongue, floor: number, time: number) {
  const life = (time * 0.42 + t.phase * 0.37) % 1;
  const size = t.w * 0.2 * Math.sin(Math.PI * Math.min(1, life * 1.15 + 0.02));
  if (size < 1) return;
  const x = t.x + t.h * (t.lean * 1.1 + 0.16 * Math.sin(life * 5 + t.phase));
  const y = floor - t.h * (0.98 + life * 0.34);
  const bend = size * Math.sin(life * 7 + t.phase);
  path.moveTo(x + bend, y - size * 2.1);
  path.quadraticCurveTo(x + size * 1.15, y - size * 0.4, x + size * 0.7, y + size * 0.4);
  path.quadraticCurveTo(x, y + size * 1.2, x - size * 0.7, y + size * 0.4);
  path.quadraticCurveTo(x - size * 1.05, y - size * 0.5, x + bend, y - size * 2.1);
  path.closePath();
}

export function Blaze() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let line = 0;
    let front: Tongue[] = [];
    let back: Tongue[] = [];
    let flame = "";
    let night = "";
    let frame = 0;
    let seen = true;

    const draw = (time: number) => {
      const solid = new Path2D();
      const drawn = new Path2D();
      for (const t of back) trace(drawn, t, height, time);
      for (const t of front) trace(solid, t, height, time);
      for (const t of front) if (t.h > height * 0.4) spark(solid, t, height, time);
      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = "round";
      // Stroke first, fill over it: only the outer contour of the whole row stays visible.
      ctx.strokeStyle = flame;
      ctx.lineWidth = line * 2;
      ctx.stroke(drawn);
      ctx.fillStyle = night;
      ctx.fill(drawn);
      ctx.fillStyle = flame;
      ctx.fill(solid);
    };

    const loop = (now: number) => {
      draw(now / 1000);
      frame = requestAnimationFrame(loop);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (!width) return;
      if (still.matches) draw(2.4);
      else if (seen) frame = requestAnimationFrame(loop);
    };

    const measure = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const css = getComputedStyle(canvas);
      flame = css.getPropertyValue("--sec-flame");
      night = css.getPropertyValue("--sec-night");
      const small = width < 720;
      const clear = small ? width * 0.62 : Math.min(560, width * 0.42);
      line = small ? 4 : 7;
      front = plant(width, height * 0.7, small ? 46 : 104, clear * 0.88, 0);
      back = plant(width, height * 0.9, small ? 74 : 172, clear * 0.98, 5);
      run();
    };

    const size = new ResizeObserver(measure);
    size.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    view.observe(canvas);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      still.removeEventListener("change", run);
    };
  }, []);

  return <canvas ref={ref} className={s.blaze} />;
}
