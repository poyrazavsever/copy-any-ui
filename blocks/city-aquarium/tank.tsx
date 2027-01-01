"use client";

import { useEffect, useRef, useState } from "react";
import s from "./city-aquarium.module.css";
import { drawJelly, pullAt } from "./jelly";

/** Where the three hang: part of the width, part of the height, radius in units of the picture. */
const WIDE = [
  { x: 0.9, y: 0.2, r: 0.062, near: 0.15, beat: 0.2, seed: 4 },
  { x: 0.415, y: 0.17, r: 0.118, near: 0.6, beat: 0.62, seed: 2 },
  { x: 0.7, y: 0.25, r: 0.204, near: 1, beat: 0.02, seed: 0 },
];
const TALL = [
  { x: 0.86, y: 0.13, r: 0.085, near: 0.15, beat: 0.2, seed: 4 },
  { x: 0.2, y: 0.17, r: 0.115, near: 0.6, beat: 0.62, seed: 2 },
  { x: 0.6, y: 0.3, r: 0.25, near: 1, beat: 0.02, seed: 0 },
];
const unit = (w: number, h: number) => (w > h * 0.9 ? Math.min(w, h * 1.7) : w * 1.12);

/** Three moon jellyfish. They pump, drift, and lean away from the pointer. */
export function Tank() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    const c = canvas.current?.getContext("2d");
    if (!el || !canvas.current || !c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const shy = WIDE.map(() => ({ x: 0, y: 0, lean: 0 }));
    const pointer = { x: -9999, y: -9999 };
    let w = 0;
    let h = 0;
    let time = 0;
    let last = 0;
    let frame = 0;
    let seen = true;

    const draw = (dt: number) => {
      time += dt;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, w, h);
      const u = unit(w, h);
      (w > h * 0.9 ? WIDE : TALL).forEach((j, i) => {
        const r = j.r * u;
        const beat = j.beat + time * (0.2 + (1 - j.near) * 0.06);
        const pull = still.matches ? 0.12 : pullAt(beat);
        const from = shy[i];
        const x = j.x * w + Math.sin(time * 0.11 + j.seed) * r * 0.14;
        // It rises with each pull and sinks back while it glides
        const y =
          j.y * h + Math.sin(time * 0.16 + j.seed * 2) * r * 0.12 - pullAt(beat - 0.14) * r * 0.1;
        const dx = x + from.x - pointer.x;
        const dy = y + from.y + r * 0.5 - pointer.y;
        const away = Math.hypot(dx, dy) || 1;
        const push = Math.max(0, 1 - away / (r * 2.3)) ** 1.4;
        const ease = 1 - Math.exp(-dt * 1.5);
        from.x += ((dx / away) * push * r * 0.75 - from.x) * ease;
        from.y += ((dy / away) * push * r * 0.5 - from.y) * ease;
        from.lean += ((dx / away) * push * 0.55 - from.lean) * ease;
        drawJelly(c, {
          x: x + from.x,
          y: y + from.y,
          r,
          pull,
          time: time + j.seed * 3,
          near: j.near,
          seed: j.seed,
          lean: [0.26, -0.3, 0.14][i] + Math.sin(time * 0.13 + j.seed) * 0.06 + from.lean,
        });
      });
    };
    const size = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      if (!canvas.current) return;
      canvas.current.width = Math.round(w * ratio);
      canvas.current.height = Math.round(h * ratio);
      draw(0);
    };
    const loop = (now: number) => {
      draw(last ? Math.min(0.05, (now - last) / 1000) : 0);
      last = now;
      frame = requestAnimationFrame(loop);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (seen && !document.hidden && !still.matches) frame = requestAnimationFrame(loop);
    };
    const near = (e: PointerEvent) => {
      const at = el.getBoundingClientRect();
      pointer.x = e.clientX - at.left;
      pointer.y = e.clientY - at.top;
    };
    const gone = () => {
      pointer.x = -9999;
    };

    const sizes = new ResizeObserver(size);
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      play();
    });
    sizes.observe(el);
    view.observe(el);
    size();
    setReady(true);
    const host = el.parentElement ?? el;
    host.addEventListener("pointermove", near);
    host.addEventListener("pointerdown", near);
    host.addEventListener("pointerleave", gone);
    document.addEventListener("visibilitychange", play);
    still.addEventListener("change", play);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      view.disconnect();
      host.removeEventListener("pointermove", near);
      host.removeEventListener("pointerdown", near);
      host.removeEventListener("pointerleave", gone);
      document.removeEventListener("visibilitychange", play);
      still.removeEventListener("change", play);
    };
  }, []);

  return (
    <div
      ref={box}
      className={s.jellies}
      data-ready={ready}
      role="img"
      aria-label="Three moon jellyfish, pale blue and clear, with four violet rings in each bell"
    >
      {WIDE.map((j) => (
        // biome-ignore lint/performance/noImgElement: a still of our own drawing, until the canvas runs
        <img
          key={j.seed}
          src="/blocks/city-aquarium/jelly.webp"
          alt=""
          width={600}
          height={600}
          data-jelly={j.seed}
        />
      ))}
      <canvas ref={canvas} />
    </div>
  );
}
