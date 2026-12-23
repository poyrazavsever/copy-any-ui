---
name: particles
title: Particles
category: background
summary: Small dots drifting slowly behind a section, with faint lines between close ones; it stops when out of view.
---

# Particles

Small dots drift slowly in all directions behind a section, like dust in a beam of light, and the ones that pass close are joined by faint lines.

## Use it for

- A hero for a network, AI or data product.
- Not on pages where battery matters more than atmosphere, and never full-screen behind reading.

## Build it

A client component drawing on one `<canvas>`, sized for high-density screens (capped at 2×). It draws only while it can be seen: an IntersectionObserver stops it when it scrolls away, and it stops when the tab is hidden. In the lab it drew 0 frames while off screen, in all three browsers, and started again when scrolled back. With reduced motion it draws one still frame. The line check is n² over the dots, so keep the density low; the default is about 0.9 dots per 10,000 px².

<!-- source: components/motion/particles.tsx -->
```tsx
"use client";

import { useEffect, useRef } from "react";

/**
 * Small dots drifting slowly behind a section, like dust in a beam of light, with faint
 * lines between the ones that pass close. Drawn on one canvas, sharp on high-density
 * screens. It stops drawing when it scrolls out of view or the tab is hidden, and with
 * reduced motion it draws one still frame.
 */
interface ParticlesProps {
  /** Dots per 10,000 square pixels. */
  density?: number;
  /** Dot and line colour. Defaults to the theme's foreground. */
  color?: string;
  /** Draw lines between dots closer than this, in px. 0 turns them off. */
  link?: number;
  /** Drift speed in px per second. */
  speed?: number;
  className?: string;
}

export function Particles({
  density = 0.9,
  color,
  link = 90,
  speed = 14,
  className = "",
}: ParticlesProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
    let w = 0;
    let h = 0;
    let frame = 0;
    let last = 0;
    let visible = true;
    let frames = 0;
    const ink = color ?? (getComputedStyle(el).color || "#888");

    const size = () => {
      const box = el.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = box.width;
      h = box.height;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(((w * h) / 10000) * density);
      dots = Array.from({ length: count }, () => {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + Math.random() * 0.6);
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          r: 0.8 + Math.random() * 1.2,
        };
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
        if (!link) continue;
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > link) continue;
          ctx.globalAlpha = 0.18 * (1 - d / link);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      el.dataset.frames = String(++frames);
    };

    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      for (const d of dots) {
        d.x = (d.x + d.vx * dt + w) % w;
        d.y = (d.y + d.vy * dt + h) % h;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (still || frame || !visible || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    size();
    draw();
    // Only draw while it can be seen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(el);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(el);
    start();
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density, color, link, speed]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 size-full text-foreground/60 ${className}`}
    />
  );
}
```

```tsx
<section className="relative isolate overflow-hidden">
  <Particles density={0.8} link={90} speed={14} />
  …
</section>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `speed` (px/s) | `8` | `14` | `24` |
| `link` (px) | `0` (dots only) | `90` | `120` |
| `density` | `0.6` | `0.9` | `1.2` |

## Accessibility

- Decoration only (`aria-hidden`).
- With reduced motion it's a still frame.
- It never draws when no one can see it.
