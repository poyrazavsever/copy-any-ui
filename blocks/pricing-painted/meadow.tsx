"use client";

import { useEffect, useRef } from "react";
import { meadow } from "./paintings";
import s from "./pricing-painted.module.css";
import { getWatercolour, readPigments } from "./watercolour";

/** The last thing on the page: a strip of the same meadow, painted once when you reach it. */
export function Meadow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const studio = getWatercolour();
    if (!canvas || !studio) return;
    const inks = readPigments(canvas);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let marks = meadow(0);
    let time = still ? 5 : 0;
    let seen = still;
    let frame = 0;
    let before = 0;

    const paint = () => {
      const unit = canvas.height / 500;
      studio.paint(canvas, marks, inks, unit, time, 0);
    };
    const tick = (now: number) => {
      time = Math.min(5, time + Math.min(0.05, before ? (now - before) / 1000 : 0.016));
      before = now;
      paint();
      frame = time < 5 ? requestAnimationFrame(tick) : 0;
    };
    const size = new ResizeObserver(() => {
      const ratio = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      marks = meadow((canvas.width / canvas.height) * 500);
      if (seen) paint();
    });
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || seen) return;
        seen = true;
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.25 },
    );
    size.observe(canvas);
    sight.observe(canvas);
    return () => {
      size.disconnect();
      sight.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true">
      <canvas ref={ref} className={s.meadow} />
    </div>
  );
}
