"use client";

import { useEffect, useRef } from "react";
import { canvasLoop, fitCanvas } from "./canvas-loop";

/**
 * A quiet matrix of dots behind a section that ripples out from the pointer: move the
 * mouse and rings run outward through the grid, swelling and tinting the dots they pass;
 * a tap or click sends one too. When nobody touches it, a ring starts by itself now and
 * then, so it never looks dead. One canvas; it stops drawing off screen and in a hidden
 * tab. The middle is dimmed under a mask so the text on top stays easy to read. With
 * reduced motion only the still grid shows.
 */
interface DotRippleProps {
  /** Distance between dots in px. */
  cell?: number;
  /** Colour of the rings. Defaults to the theme's foreground. */
  accent?: string;
  className?: string;
}

interface Ring {
  x: number;
  y: number;
  t: number;
}

export function DotRipple({ cell = 18, accent, className = "" }: DotRippleProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    let ctx: CanvasRenderingContext2D | null = null;
    let w = 0;
    let h = 0;
    let now = 0;
    let lastRing = -10;
    let lastPos = { x: -999, y: -999 };
    const rings: Ring[] = [];
    const SPEED = 240;
    const LIFE = 1.8;
    const BAND = 46;

    const add = (x: number, y: number) => {
      rings.push({ x, y, t: now });
      lastRing = now;
      if (rings.length > 6) rings.shift();
    };
    const local = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = local(e);
      if (now - lastRing < 0.18 || Math.hypot(p.x - lastPos.x, p.y - lastPos.y) < 70) return;
      lastPos = p;
      add(p.x, p.y);
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      lastPos = p;
      add(p.x, p.y);
    };

    const draw = (t: number) => {
      now = t;
      if (!ctx) return;
      if (t - lastRing > 3.2 && t > 0.5)
        add(w * (0.2 + Math.random() * 0.6), h * (0.2 + Math.random() * 0.6));
      while (rings.length && t - rings[0].t > LIFE) rings.shift();
      const ink = getComputedStyle(el).color;
      ctx.clearRect(0, 0, w, h);
      const ox = (w % cell) / 2;
      const oy = (h % cell) / 2;
      for (let y = oy; y <= h; y += cell) {
        for (let x = ox; x <= w; x += cell) {
          let e = 0;
          for (const r of rings) {
            const age = t - r.t;
            const d = Math.hypot(x - r.x, y - r.y);
            const k = Math.max(0, 1 - Math.abs(d - age * SPEED) / BAND) * (1 - age / LIFE);
            if (k > e) e = k;
          }
          if (e > 0.04) {
            ctx.globalAlpha = 0.25 + e * 0.6;
            ctx.fillStyle = accent ?? ink;
          } else {
            ctx.globalAlpha = 0.22;
            ctx.fillStyle = ink;
          }
          ctx.beginPath();
          ctx.arc(x, y, 1 + e * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const stop = canvasLoop(el, {
      resize: (bw, bh) => {
        w = bw;
        h = bh;
        ctx = fitCanvas(el, w, h);
      },
      draw,
      fps: 45,
    });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerdown", onDown);
    }
    return () => {
      stop();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
    };
  }, [cell, accent]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 size-full text-foreground [mask-image:radial-gradient(ellipse_55%_50%_at_50%_50%,rgb(0_0_0/0.35),#000_90%)] ${className}`}
    />
  );
}
