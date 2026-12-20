"use client";

import { useEffect, useRef } from "react";
import { canvasLoop, reducedMotion, toRgba } from "./canvas-loop";

/**
 * A soft gradient drawn with an ordered dither, like an early computer screen printing a
 * photo: two colours spread from slowly drifting pools, and instead of smooth blending
 * each pixel is on or off against a 4×4 pattern, so the fade becomes a fine, even texture
 * with no banding. Drawn small and scaled up with sharp pixels, at 20 frames a second;
 * the middle is kept sparse for the text on top. Stops off screen and in a hidden tab;
 * with reduced motion it draws one still frame.
 */
interface DitherGradientProps {
  /** The two colours, any CSS colour. */
  colors: [string, string];
  /** Size of one dither pixel in CSS px. */
  pixel?: number;
  /** Strength from 0 to 1. */
  opacity?: number;
  className?: string;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export function DitherGradient({
  colors,
  pixel = 3,
  opacity = 0.55,
  className = "",
}: DitherGradientProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [c0, c1] = colors;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const a = toRgba(c0);
    const b = toRgba(c1);
    const alpha = Math.round(255 * opacity);
    let w = 0;
    let h = 0;
    let img: ImageData | null = null;

    const draw = (t: number) => {
      if (!img) return;
      const d = img.data;
      // Two pools of colour drifting on slow loops.
      const p0 = { x: 0.15 + Math.sin(t * 0.13) * 0.12, y: 0.2 + Math.cos(t * 0.11) * 0.15 };
      const p1 = { x: 0.85 + Math.cos(t * 0.1) * 0.12, y: 0.8 + Math.sin(t * 0.14) * 0.15 };
      for (let y = 0; y < h; y++) {
        const ny = y / h;
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const v0 = Math.max(0, 1 - Math.hypot(nx - p0.x, (ny - p0.y) * 0.7) * 1.7);
          const v1 = Math.max(0, 1 - Math.hypot(nx - p1.x, (ny - p1.y) * 0.7) * 1.7);
          // Sparse in the middle, where the text sits.
          const mid = Math.min(1, Math.hypot((nx - 0.5) / 0.4, (ny - 0.5) / 0.38) * 0.9);
          const th = BAYER[(x & 3) + (y & 3) * 4];
          const i = (y * w + x) * 4;
          const c = v0 * mid > th ? a : v1 * mid > th ? b : null;
          if (c) {
            d[i] = c[0];
            d[i + 1] = c[1];
            d[i + 2] = c[2];
            d[i + 3] = alpha;
          } else d[i + 3] = 0;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    return canvasLoop(el, {
      resize: (bw, bh) => {
        w = Math.max(1, Math.round(bw / pixel));
        h = Math.max(1, Math.round(bh / pixel));
        el.width = w;
        el.height = h;
        img = ctx.createImageData(w, h);
      },
      draw,
      fps: reducedMotion() ? 1 : 20,
    });
  }, [c0, c1, pixel, opacity]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 size-full [image-rendering:pixelated] ${className}`}
    />
  );
}
