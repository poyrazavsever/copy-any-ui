"use client";

import { type RefObject, useEffect, useRef } from "react";
import s from "./game-path.module.css";

export type Burst = (x: number, y: number, count: number, force?: number) => void;

type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  size: number;
  tone: string;
  star: boolean;
  life: number;
};

const TONES = ["--sec-gold", "--pim-pink", "--pim-cream", "--sec-accent-soft"];

/** Paper stars and strips on a canvas. It only runs while something is in the air. */
export function Confetti({ api }: { api: RefObject<Burst | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const css = getComputedStyle(el);
    const tones = TONES.map((t) => css.getPropertyValue(t).trim());
    let bits: Bit[] = [];
    let raf = 0;
    let last = 0;

    const star = (r: number) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const k = i % 2 ? r * 0.5 : r;
        g.lineTo(Math.cos(a) * k, Math.sin(a) * k);
      }
      g.closePath();
      g.fill();
    };

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const dpr = Math.min(2, devicePixelRatio || 1);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      for (const b of bits) {
        const drag = Math.exp(-2.1 * dt);
        b.vx *= drag;
        b.vy = b.vy * drag + 620 * dt;
        b.x += (b.vx + Math.sin(b.a * 0.8) * 26) * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        b.life -= dt;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.a * 0.5);
        g.globalAlpha = Math.max(0, Math.min(1, b.life * 2.5));
        g.fillStyle = b.tone;
        // The flat strips turn over as they fall.
        g.scale(1, b.star ? 1 : Math.cos(b.a * 1.7));
        if (b.star) star(b.size);
        else g.fillRect(-b.size * 0.8, -b.size * 0.4, b.size * 1.6, b.size * 0.8);
        g.restore();
      }
      bits = bits.filter((b) => b.life > 0 && b.y < h + 30);
      raf = bits.length ? requestAnimationFrame(frame) : 0;
      if (!raf) g.clearRect(0, 0, w, h);
    };

    api.current = (x, y, count, force = 1) => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (let i = 0; i < count; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.25;
        const v = (320 + Math.random() * 620) * force;
        bits.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          a: Math.random() * 6,
          va: (Math.random() - 0.5) * 14,
          size: 5 + Math.random() * 6,
          tone: tones[i % tones.length] ?? "",
          star: i % 3 !== 0,
          life: 1.3 + Math.random() * 1.5 * force,
        });
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    return () => {
      cancelAnimationFrame(raf);
      api.current = null;
    };
  }, [api]);

  return <canvas ref={ref} className={s.confetti} />;
}
