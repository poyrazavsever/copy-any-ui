"use client";

import { useEffect, useRef } from "react";
import { canvasLoop, fitCanvas } from "./canvas-loop";

/**
 * A star chart behind a section: a few dozen points, each swaying slowly around its own
 * home, joined to their two nearest neighbours by thin lines. As the points sway, links
 * fade out and new ones fade in, so the constellations slowly redraw themselves. Points
 * stay near home instead of wandering off, so the shapes hold. One canvas; it stops
 * drawing when scrolled out of view or the tab is hidden, and with reduced motion it
 * draws one still chart.
 */
interface ConstellationProps {
  /** Points per 100,000 square pixels. */
  density?: number;
  /** Line and star colour. Defaults to the theme's foreground. */
  color?: string;
  className?: string;
}

interface Star {
  ax: number;
  ay: number;
  rx: number;
  ry: number;
  p: number;
  s: number;
  size: number;
  x: number;
  y: number;
}

export function Constellation({ density = 3.4, color, className = "" }: ConstellationProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let ctx: CanvasRenderingContext2D | null = null;
    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    // How visible each link is, from 0 to 1, keyed "i-j".
    const links = new Map<string, number>();

    const seed = () => {
      const count = Math.max(14, Math.min(64, Math.round(((w * h) / 100000) * density)));
      stars = Array.from({ length: count }, () => {
        const ax = Math.random() * w;
        const ay = Math.random() * h;
        return {
          ax,
          ay,
          rx: 14 + Math.random() * 26,
          ry: 10 + Math.random() * 22,
          p: Math.random() * Math.PI * 2,
          s: 0.12 + Math.random() * 0.18,
          size: Math.random() < 0.18 ? 2.2 : 1 + Math.random() * 0.8,
          x: ax,
          y: ay,
        };
      });
      links.clear();
    };

    const draw = (t: number, dt: number) => {
      if (!ctx) return;
      for (const s of stars) {
        s.x = s.ax + Math.cos(t * s.s + s.p) * s.rx;
        s.y = s.ay + Math.sin(t * s.s * 1.3 + s.p) * s.ry;
      }
      // Each star links to its two nearest.
      const want = new Set<string>();
      for (let i = 0; i < stars.length; i++) {
        let a = -1;
        let b = -1;
        let da = Number.POSITIVE_INFINITY;
        let db = Number.POSITIVE_INFINITY;
        for (let j = 0; j < stars.length; j++) {
          if (i === j) continue;
          const d = (stars[i].x - stars[j].x) ** 2 + (stars[i].y - stars[j].y) ** 2;
          if (d < da) {
            b = a;
            db = da;
            a = j;
            da = d;
          } else if (d < db) {
            b = j;
            db = d;
          }
        }
        for (const j of [a, b]) if (j >= 0) want.add(i < j ? `${i}-${j}` : `${j}-${i}`);
      }
      const fade = dt === 0 ? 1 : Math.min(1, dt * 1.2);
      for (const k of want) if (!links.has(k)) links.set(k, dt === 0 ? 1 : 0);
      for (const [k, v] of links) {
        const nv = want.has(k) ? Math.min(1, v + fade) : v - fade;
        if (nv <= 0) links.delete(k);
        else links.set(k, nv);
      }

      const ink = color ?? getComputedStyle(el).color;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;
      ctx.lineWidth = 0.8;
      for (const [k, v] of links) {
        const [i, j] = k.split("-").map(Number);
        const A = stars[i];
        const B = stars[j];
        const len = Math.hypot(B.x - A.x, B.y - A.y);
        if (len < 12) continue;
        // Leave a small gap at each star, as on a printed chart.
        const ux = (B.x - A.x) / len;
        const uy = (B.y - A.y) / len;
        ctx.globalAlpha = 0.32 * v;
        ctx.beginPath();
        ctx.moveTo(A.x + ux * 5, A.y + uy * 5);
        ctx.lineTo(B.x - ux * 5, B.y - uy * 5);
        ctx.stroke();
      }
      for (const s of stars) {
        ctx.globalAlpha = s.size > 2 ? 0.75 : 0.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        if (s.size > 2) {
          ctx.globalAlpha = 0.25;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    return canvasLoop(el, {
      resize: (bw, bh) => {
        const first = w === 0;
        const changed = Math.abs(bw - w) > 40 || Math.abs(bh - h) > 40;
        w = bw;
        h = bh;
        ctx = fitCanvas(el, w, h);
        if (first || changed) seed();
      },
      draw,
      fps: 40,
    });
  }, [density, color]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 size-full text-foreground/70 [mask-image:radial-gradient(ellipse_55%_50%_at_50%_50%,rgb(0_0_0/0.3),#000_85%)] ${className}`}
    />
  );
}
