"use client";

import { useEffect, useRef } from "react";
import { canvasLoop, fitCanvas } from "./canvas-loop";

/**
 * A halftone gradient, like a printed poster: a grid of dots that are large where the
 * colour is strong and shrink to nothing where it fades. The light that sets their size
 * circles slowly around the corners, so the print seems to breathe, and the middle stays
 * clear for the text on top. One canvas at 30 frames a second, stopped off screen and in a
 * hidden tab; with reduced motion it draws one still frame.
 */
interface HalftoneProps {
  /** Dot colour. */
  color?: string;
  /** Distance between dots in px. */
  cell?: number;
  className?: string;
}

export function Halftone({ color, cell = 14, className = "" }: HalftoneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let ctx: CanvasRenderingContext2D | null = null;
    let w = 0;
    let h = 0;
    const smooth = (a: number, b: number, x: number) => {
      const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };

    const draw = (t: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color ?? getComputedStyle(el).color;
      const diag = Math.hypot(w, h);
      // Two lights on slow loops near opposite corners.
      const lights = [
        { x: w * (0.92 + Math.cos(t * 0.21) * 0.1), y: h * (0.95 + Math.sin(t * 0.17) * 0.12) },
        { x: w * (0.06 + Math.sin(t * 0.15) * 0.1), y: h * (0.04 + Math.cos(t * 0.19) * 0.12) },
      ];
      const max = cell * 0.46;
      const row = cell * 0.866;
      let r = 0;
      for (let y = 0; y <= h + row; y += row, r++) {
        const shift = r % 2 ? cell / 2 : 0;
        for (let x = shift; x <= w + cell; x += cell) {
          let v = 0;
          for (const l of lights) {
            const d = Math.hypot(x - l.x, y - l.y) / diag;
            v = Math.max(v, 1 - smooth(0.05, 0.62, d));
          }
          // Keep the middle, where the text sits, clear.
          const cx = (x / w - 0.5) / 0.42;
          const cy = (y / h - 0.5) / 0.4;
          v *= smooth(0.55, 1.15, Math.hypot(cx, cy));
          const rad = max * v;
          if (rad < 0.4) continue;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    return canvasLoop(el, {
      resize: (bw, bh) => {
        w = bw;
        h = bh;
        ctx = fitCanvas(el, w, h);
      },
      draw,
      fps: 30,
    });
  }, [color, cell]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 size-full text-foreground/25 ${className}`}
    />
  );
}
