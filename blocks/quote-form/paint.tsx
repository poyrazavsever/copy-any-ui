"use client";

import { type RefObject, useEffect, useRef } from "react";
import s from "./quote-form.module.css";

export type PaintApi = { splash: (clientX: number, force?: number) => void };

const COLS = 72;

/** Paint standing in the side panel. Its surface is a row of coupled springs, its level follows the steps. */
export function Paint({ level, api }: { level: number; api: RefObject<PaintApi | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef(level);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    want.current = level;
    wake.current();
  }, [level]);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const css = getComputedStyle(el);
    const top = css.getPropertyValue("--sec-paint-top").trim();
    const full = css.getPropertyValue("--sec-paint").trim();
    const edge = css.getPropertyValue("--sec-paint-edge").trim();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const y = new Float32Array(COLS);
    const v = new Float32Array(COLS);
    let w = 0;
    let h = 0;
    let at = want.current;
    let speed = 0;
    let raf = 0;
    let last = 0;
    let seen = true;

    const draw = (now: number) => {
      g.clearRect(0, 0, w, h);
      const base = h * (1 - at);
      const height = (i: number) =>
        base +
        (y[i] ?? 0) +
        (calm ? 0 : Math.sin(i * 0.11 + now / 1500) * 3.2 + Math.sin(i * 0.05 - now / 2300) * 4);
      const trace = (lift: number) => {
        g.beginPath();
        g.moveTo(-2, height(0) + lift);
        for (let i = 1; i < COLS; i++) {
          const x0 = ((i - 1) / (COLS - 1)) * w;
          const x1 = (i / (COLS - 1)) * w;
          g.quadraticCurveTo(
            x0,
            height(i - 1) + lift,
            (x0 + x1) / 2,
            (height(i - 1) + height(i)) / 2 + lift,
          );
        }
        g.lineTo(w + 2, height(COLS - 1) + lift);
      };
      trace(0);
      g.lineTo(w + 2, h + 2);
      g.lineTo(-2, h + 2);
      g.closePath();
      const fill = g.createLinearGradient(0, base - 10, 0, h);
      fill.addColorStop(0, top);
      fill.addColorStop(1, full);
      g.fillStyle = fill;
      g.fill();
      // light along the surface, brighter while it moves
      let stir = 0;
      for (const n of v) stir += Math.abs(n);
      trace(0.75);
      g.strokeStyle = edge;
      g.lineWidth = 1.5;
      // quieter on phones, where it runs behind the words
      g.globalAlpha = Math.min(0.85, (w > h ? 0.14 : 0.32) + stir / COLS / 90);
      g.stroke();
      g.globalAlpha = 1;
    };

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const parts = 4;
      const d = dt / parts;
      for (let p = 0; p < parts; p++) {
        speed += ((want.current - at) * 26 - speed * 7.2) * d;
        at += speed * d;
        for (let i = 0; i < COLS; i++) {
          const l = y[i - 1] ?? y[i] ?? 0;
          const r = y[i + 1] ?? y[i] ?? 0;
          const c = y[i] ?? 0;
          v[i] = (v[i] ?? 0) + ((l + r - 2 * c) * 1500 - c * 26 - (v[i] ?? 0) * 2.1) * d;
        }
        for (let i = 0; i < COLS; i++) y[i] = (y[i] ?? 0) + (v[i] ?? 0) * d;
      }
      draw(now);
      raf = seen ? requestAnimationFrame(step) : 0;
    };

    const start = () => {
      if (calm) {
        at = want.current;
        draw(0);
      } else if (!raf && seen) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    wake.current = start;

    api.current = {
      splash(clientX, force = 1) {
        if (calm) return;
        const r = el.getBoundingClientRect();
        const c = Math.max(4, Math.min(COLS - 5, ((clientX - r.left) / r.width) * COLS));
        for (let i = 0; i < COLS; i++)
          v[i] = (v[i] ?? 0) + Math.exp(-(((i - c) / 3.4) ** 2)) * 300 * force;
      },
    };

    const size = new ResizeObserver(() => {
      const k = Math.min(2, window.devicePixelRatio || 1);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * k);
      el.height = Math.round(h * k);
      g.setTransform(k, 0, 0, k, 0, 0);
      draw(performance.now());
    });
    size.observe(el);
    const watch = new IntersectionObserver(([e]) => {
      seen = e?.isIntersecting ?? true;
      if (seen) start();
    });
    watch.observe(el);
    start();
    return () => {
      size.disconnect();
      watch.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [api]);

  return <canvas ref={canvas} className={s.paint} />;
}
