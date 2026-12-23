"use client";

import { useEffect, useRef } from "react";
import s from "./not-found.module.css";

type Point = [number, number];

// Both numerals are drawn in a 285 x 353 box and cut into short pieces, so every edge can bend.
const BOX = { w: 285, h: 353 };

function cut(corners: Point[], step = 13) {
  const points: Point[] = [];
  corners.forEach(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % corners.length];
    const pieces = Math.max(1, Math.round(Math.hypot(nx - x, ny - y) / step));
    for (let k = 0; k < pieces; k++)
      points.push([x + ((nx - x) * k) / pieces, y + ((ny - y) * k) / pieces]);
  });
  return points;
}

function oval(rx: number, ry: number, roundness: number, count: number) {
  return Array.from({ length: count }, (_, i): Point => {
    const a = (i / count) * Math.PI * 2;
    const c = Math.cos(a);
    const d = Math.sin(a);
    return [
      BOX.w / 2 + Math.sign(c) * Math.abs(c) ** (2 / roundness) * rx,
      BOX.h / 2 + Math.sign(d) * Math.abs(d) ** (2 / roundness) * ry,
    ];
  });
}

const four = [
  cut([
    [142, 0],
    [240, 0],
    [240, 230],
    [285, 230],
    [285, 292],
    [240, 292],
    [240, 353],
    [167, 353],
    [167, 292],
    [0, 292],
    [0, 226],
  ]),
  cut([
    [165, 84],
    [167, 84],
    [167, 230],
    [73, 230],
    [73, 227],
  ]),
];
const zero = [oval(142.5, 176.5, 2.24, 96), oval(66, 116, 2.24, 72)];

export function Wall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !area || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let pitch = 0;
    let ink = "";
    let frame = 0;
    let last = 0;
    let drift = 0;
    let seen = true;
    let met = false; // has a pointer been here yet?
    let fade = 0;
    // The lens is a weight on a spring: it trails the pointer and overshoots a little.
    const lens = { x: 0, y: 0, vx: 0, vy: 0, power: 0, vp: 0 };
    const aim = { x: 0, y: 0, power: 0 };

    const draw = () => {
      const scale = (pitch * 0.947) / BOX.w;
      const rowPitch = pitch * 1.36;
      const bob = pitch * 0.142;
      const reach = pitch * 1.3;
      const reach2 = reach * reach;
      const rows = Math.ceil(height / rowPitch / 2 + 0.6);
      // Speed smears the ink along, but never far enough to fold a numeral over itself.
      const speed = Math.hypot(lens.vx, lens.vy) || 1;
      const smear = Math.min(0.06, (reach * 0.2) / speed);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = ink;

      for (let r = -rows; r <= rows; r++) {
        const shift = (r % 2 === 0 ? 1 : -1) * drift;
        const from = Math.floor((-width / 2 - shift) / pitch - 0.6);
        const to = Math.ceil((width / 2 - shift) / pitch + 0.6);
        for (let c = from; c <= to; c++) {
          const cx = width / 2 + c * pitch + shift;
          // The same slow wave runs through every row, so neighbours never collide.
          const cy =
            height * 0.41 + r * rowPitch - bob * Math.cos((Math.PI * (cx - width / 2)) / pitch);
          const shape = Math.abs(c + r) % 2 === 0 ? zero : four;
          const path = new Path2D();
          for (const ring of shape) {
            ring.forEach(([gx, gy], i) => {
              let x = cx + (gx - BOX.w / 2) * scale;
              let y = cy + (gy - BOX.h / 2) * scale;
              const dx = x - lens.x;
              const dy = y - lens.y;
              const d2 = dx * dx + dy * dy;
              if (d2 < reach2) {
                const k = (1 - d2 / reach2) ** 2;
                x += (dx * 0.66 * lens.power + lens.vx * smear) * k;
                y += (dy * 0.66 * lens.power + lens.vy * smear) * k;
              }
              if (i) path.lineTo(x, y);
              else path.moveTo(x, y);
            });
            path.closePath();
          }
          ctx.fill(path, "evenodd");
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      drift = (drift + pitch * 0.075 * dt) % (pitch * 2);
      if (!met) {
        // Until someone points, the lens strolls by itself. This is also what touch screens see.
        const t = now / 1000;
        aim.x = width * (0.5 + 0.3 * Math.sin(t * 0.42 + 0.4));
        aim.y = height * (0.42 + 0.2 * Math.sin(t * 0.61));
        aim.power = 0.85;
      }
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        lens.vx += ((aim.x - lens.x) * 130 - lens.vx * 15) * h;
        lens.vy += ((aim.y - lens.y) * 130 - lens.vy * 15) * h;
        lens.vp += ((aim.power - lens.power) * 90 - lens.vp * 11) * h;
        lens.x += lens.vx * h;
        lens.y += lens.vy * h;
        lens.power += lens.vp * h;
      }
      draw();
      frame = requestAnimationFrame(loop);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      // Nothing to lay out until the canvas has a size.
      if (!pitch) return;
      if (still.matches) {
        drift = 0;
        Object.assign(lens, { vx: 0, vy: 0, power: 0 });
        draw();
      } else if (seen) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };

    const measure = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      const old = width;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) {
        pitch = 0;
        cancelAnimationFrame(frame);
        return;
      }
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pitch = Math.max(width * 0.225, Math.min(width * 0.5, height * 0.25));
      ink = getComputedStyle(canvas).color;
      if (!old) Object.assign(lens, { x: width * 0.62, y: height * 0.42 });
      // Resizing wipes the canvas, so paint at once instead of waiting for the next frame.
      draw();
      run();
    };

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      aim.x = event.clientX - box.left;
      aim.y = event.clientY - box.top;
      if (lens.power < 0.05) Object.assign(lens, { x: aim.x, y: aim.y, vx: 0, vy: 0 });
      aim.power = 1;
      met = true;
      clearTimeout(fade);
    };
    const onLeave = () => {
      aim.power = 0;
      // After a while the lens goes for a walk again.
      clearTimeout(fade);
      fade = window.setTimeout(() => {
        met = false;
      }, 2500);
    };

    const size = new ResizeObserver(measure);
    size.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    view.observe(canvas);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerdown", onMove);
    area.addEventListener("pointerleave", onLeave);
    area.addEventListener("pointercancel", onLeave);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fade);
      size.disconnect();
      view.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerdown", onMove);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("pointercancel", onLeave);
      still.removeEventListener("change", run);
    };
  }, []);

  return <canvas ref={ref} className={s.wall} />;
}
