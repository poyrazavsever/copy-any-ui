"use client";

import { type ReactNode, useEffect, useRef } from "react";
import s from "./funeral-home.module.css";

/** Seconds the light needs to catch up with the page. Long on purpose. */
const LAG = 1.1;

/**
 * Sky above, sea below; the edge between them is the horizon.
 * The light moves from `from` to `to` (0 before sunrise, 1 full morning) while the scene passes.
 */
export function Scene({
  from,
  to,
  sky,
  sea,
  className = "",
  headland = false,
}: {
  from: number;
  to: number;
  sky: ReactNode;
  sea: ReactNode;
  className?: string;
  headland?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const layers = [...el.querySelectorAll<HTMLElement>("[data-light]")];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let now = from;
    let frame = 0;
    let last = 0;
    let seen = false;

    const paint = () => {
      for (const l of layers) l.style.opacity = now.toFixed(4);
    };
    const target = () => {
      const box = el.getBoundingClientRect();
      const top = box.top + scrollY;
      const start = Math.max(0, top - innerHeight);
      const end = Math.min(document.documentElement.scrollHeight - innerHeight, top + box.height);
      const p = end > start ? (scrollY - start) / (end - start) : 1;
      return from + (to - from) * Math.min(1, Math.max(0, p));
    };
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const goal = target();
      now += (goal - now) * (1 - Math.exp(-dt / LAG));
      const done = Math.abs(goal - now) < 0.002;
      if (done) now = goal;
      paint();
      frame = done || !seen ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame || !seen || still.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const settle = () => {
      if (!still.matches) return wake();
      now = (from + to) / 2;
      paint();
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = Boolean(entry?.isIntersecting);
      wake();
    });
    watch.observe(el);
    settle();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    still.addEventListener("change", settle);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      still.removeEventListener("change", settle);
    };
  }, [from, to]);

  return (
    <div className={`${s.scene} ${className}`} ref={ref}>
      <div className={s.sky}>
        <span aria-hidden="true" className={s.skyDay} data-light style={{ opacity: from }} />
        <span aria-hidden="true" className={s.glow} data-light style={{ opacity: from }} />
        {headland && (
          <svg
            aria-hidden="true"
            className={s.headland}
            viewBox="0 0 900 120"
            preserveAspectRatio="none"
          >
            <path d="M0 120C260 112 420 22 900 10v110z" />
          </svg>
        )}
        <div className={s.skyIn}>{sky}</div>
      </div>
      <div className={s.sea}>
        <span aria-hidden="true" className={s.seaDay} data-light style={{ opacity: from }} />
        <div className={s.seaIn}>{sea}</div>
      </div>
    </div>
  );
}
