"use client";

import { useEffect, useRef } from "react";
import { type Drink, ices, recipe } from "./drink";
import s from "./iced-coffee-bar.module.css";

// The drawing area is 360 x 480. The glass stands on y = 456 and gets wider towards the top.
const FLOOR = 442;
const half = (y: number) => 88 + (FLOOR - y) * 0.13;
const rim = (d: Drink) => (d.size === "large" ? 34 : 128);
const W = 210;
const H = 280;

const table = Array.from({ length: 4096 }, (_, i) => {
  const n = Math.sin(i * 127.1 + 4.7) * 43758.5453;
  return n - Math.floor(n);
});
const hash = (x: number, y: number) => table[(x * 57 + y * 131) & 4095];
const noise = (x: number, y: number) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = x - i;
  const v = y - j;
  const a = u * u * (3 - 2 * u);
  const b = v * v * (3 - 2 * v);
  const top = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * a;
  const low = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * a;
  return top + (low - top) * b;
};
const step = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const cubes = [
  [-52, 30, -14],
  [44, 26, 11],
  [-6, 52, 24],
  [-66, 88, 8],
  [62, 82, -20],
  [8, 112, -9],
  [-48, 146, 19],
  [50, 142, 6],
];

export function Glass({ drink }: { drink: Drink }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef("");
  const top = rim(drink);
  const level = top + 34;
  const parts = recipe(drink);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const css = getComputedStyle(el);
    const rgb = (name: string) => {
      const h = css.getPropertyValue(name).trim().replace("#", "");
      return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16));
    };
    const dark = rgb("--drink-coffee");
    const amber = rgb("--drink-amber");
    const milk = rgb(`--drink-${drink.milk === "none" ? "whole" : drink.milk}`);
    const syrup = rgb(`--drink-${drink.syrup === "none" ? "cherry" : drink.syrup}`);
    const small = document.createElement("canvas");
    small.width = W;
    small.height = H;
    const sctx = small.getContext("2d");
    if (!sctx) return;
    const image = sctx.createImageData(W, H);
    const wet = parts.full - parts.ice;
    const milkShare = parts.milk / wet;
    // The syrup is heavier than the rest, so it lies at the bottom in its true share.
    const syrupTop = 1 - parts.syrup / wet;

    const draw = (t: number) => {
      const px = image.data;
      const front = t * 1.5 - 0.15;
      const swirl = (1 - t) * 1.4;
      for (let j = 0; j < H; j++) {
        const y = j / H;
        for (let i = 0; i < W; i++) {
          const x = i / W;
          const wx = noise(x * 3 + 3, y * 2.6 + 5 - swirl) - 0.5;
          const wy = noise(x * 2.8 + 11, y * 2.4 + 7 - swirl * 0.6) - 0.5;
          const vx = noise(x * 5 + wx * 6 + 21, y * 3 + wy * 6 + 3) - 0.5;
          const vy = noise(x * 5 + wy * 6 + 2, y * 3 + wx * 6 + 13) - 0.5;
          const n =
            noise(x * 4 + vx * 5, y * 2 + vy * 5 - swirl) * 0.62 +
            noise(x * 13 + vy * 14, y * 5 + vx * 14) * 0.26 +
            noise(x * 34 + wx * 30, y * 7 + vy * 22) * 0.12;
          const reach = step(front + 0.12, front - 0.22, y + (n - 0.5) * 0.5);
          const settle = 0.03 + step(0.35, 1, y) * 0.3 - step(0.25, 0, y) * 0.02;
          const m = milkShare ? step(0.44, 0.8, n + settle + (milkShare - 0.4)) * reach : 0;
          const s1 = parts.syrup
            ? step(syrupTop - 0.07, syrupTop + 0.015, y + wx * 0.05) * 0.96
            : 0;
          const light = 0.18 * step(0.5, 0, Math.abs(x - 0.2) * 2.4) + 0.1 * y;
          const at = (j * W + i) * 4;
          for (let c = 0; c < 3; c++) {
            const a = m < 0.4 ? m / 0.4 : 1;
            const b = m < 0.4 ? 0 : (m - 0.4) / 0.6;
            let v = dark[c] + (amber[c] - dark[c]) * Math.max(a, light);
            v += (milk[c] - v) * b;
            v += (syrup[c] - v) * s1;
            px[at + c] = v;
          }
          px[at + 3] = 255;
        }
      }
      sctx.putImageData(image, 0, 0);
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, 360, 480);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(180 - half(level) + 5, level);
      ctx.lineTo(180 + half(level) - 5, level);
      ctx.lineTo(180 + half(FLOOR - 16) - 7, FLOOR - 16);
      ctx.quadraticCurveTo(180 + 80, FLOOR - 6, 180 + 66, FLOOR - 6);
      ctx.lineTo(180 - 66, FLOOR - 6);
      ctx.quadraticCurveTo(180 - 80, FLOOR - 6, 180 - half(FLOOR - 16) + 7, FLOOR - 16);
      ctx.closePath();
      ctx.clip();
      ctx.imageSmoothingQuality = "high";
      const w = half(level) * 2;
      ctx.drawImage(small, 180 - w / 2, level, w, FLOOR - 6 - level);
      ctx.restore();
    };

    // The picture stands finished first; the pour only plays when something in the glass changes.
    const wasShown = shown.current;
    shown.current = "yes";
    if (!wasShown || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(1);
      return;
    }
    let frame = 0;
    let start = 0;
    const run = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / 2100);
      draw(1 - (1 - t) ** 2.2);
      if (t < 1) frame = requestAnimationFrame(run);
    };
    draw(0);
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [drink, level, parts.full, parts.ice, parts.milk, parts.syrup]);

  const l = 180 - half(top);
  const r = 180 + half(top);
  return (
    <div className={s.glass} aria-hidden="true">
      <canvas ref={canvas} width={720} height={960} />
      <svg viewBox="0 0 360 480" aria-hidden="true">
        <ellipse className={s.shadow} cx="196" cy="455" rx="124" ry="9" />
        <g key={`${drink.size}${drink.ice}`}>
          {cubes.slice(0, ices[drink.ice].cubes).map(([x, y, turn], i) => (
            <g key={`${x}`} transform={`translate(${180 + x} ${level + y - 14}) rotate(${turn})`}>
              <g className={s.cube} style={{ animationDelay: `${i * 85}ms` }}>
                <rect className={s.cubeBody} x="-27" y="-27" width="54" height="54" rx="10" />
                <path className={s.cubeLit} d="M-18 -21H16L9 -10H-10V10L-21 17V-18Z" />
                <rect className={s.cubeCore} x="-10" y="-10" width="25" height="25" rx="6" />
              </g>
            </g>
          ))}
        </g>
        <path
          className={s.wall}
          d={`M${l} ${top}L${180 - half(FLOOR - 4)} ${FLOOR - 4}Q${180 - 86} 456 ${180 - 70} 456H${180 + 70}Q${180 + 86} 456 ${180 + half(FLOOR - 4)} ${FLOOR - 4}L${r} ${top}`}
        />
        <path className={s.shine} d={`M${l + 24} ${top + 46}L${180 - half(400) + 19} 392`} />
        <ellipse className={s.rim} cx="180" cy={top} rx={half(top)} ry="8" />
      </svg>
    </div>
  );
}
