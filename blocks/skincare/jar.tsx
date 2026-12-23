"use client";

import { useEffect, useRef, useState } from "react";
import { FRAMES } from "./data";
import s from "./skincare.module.css";

const src = (i: number) => `/blocks/skincare/jar/${String(i).padStart(2, "0")}.webp`;

/** The lid lifts and turns with the scroll: rendered frames on a canvas, eased between scroll steps. */
export function Jar() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frames: HTMLImageElement[] = [];
    let raf = 0;
    let near = false;
    let at = -1;
    let drawn = -1;

    const goal = () => {
      const r = el.getBoundingClientRect();
      const from = innerHeight * 0.72;
      const to = innerHeight * 0.3;
      const mid = r.top + r.height / 2;
      return Math.min(1, Math.max(0, (from - mid) / (from - to)));
    };
    const step = () => {
      const to = goal() * (FRAMES - 1);
      at = at < 0 ? to : at + (to - at) * 0.16;
      if (Math.abs(to - at) < 0.02) at = to;
      const i = Math.round(at);
      if (i !== drawn && frames[i]?.complete && frames[i].naturalWidth) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(frames[i], 0, 0, cv.width, cv.height);
        drawn = i;
        setLive(true);
      }
      raf = near && (at !== to || drawn !== i) ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!raf && near) raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near && !frames.length)
          for (let i = 0; i < FRAMES; i++) {
            const img = new Image();
            img.onload = wake;
            img.src = src(i);
            frames.push(img);
          }
        wake();
      },
      { rootMargin: "60% 0px" },
    );
    io.observe(el);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, []);

  return (
    <div ref={box} className={s.jar} data-live={live || undefined}>
      {/* biome-ignore lint/performance/noImgElement: fallback frame under the canvas */}
      <img
        src={src(FRAMES - 1)}
        alt="Amber glass jar of night cream, its black lid lifted, long shadows to the left"
        width={900}
        height={818}
        loading="lazy"
      />
      <canvas ref={canvas} width={900} height={818} aria-hidden />
    </div>
  );
}
