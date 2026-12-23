"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import s from "./hotel.module.css";

/**
 * A photo that opens like a pair of sliding doors as it scrolls into view, with a title laid half
 * over it. The title exists twice at the same coordinates: once on the page, once inside the photo
 * layer in another colour. The photo layer is clipped to the gap between the doors, so every letter
 * changes colour exactly where a door edge or the photo edge crosses it.
 */
export function Doors({
  id,
  photo,
  title,
  className,
  tone,
}: {
  /** Changing this closes the doors, swaps the photo and opens them again. */
  id: string;
  photo: ReactNode;
  title: ReactNode;
  className: string;
  tone?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const shut = useRef<() => void>(() => {});
  const shown = useRef(id);

  useEffect(() => {
    if (shown.current === id) return;
    shown.current = id;
    shut.current();
  }, [id]);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let open = 0.3;
    let goal = 0.3;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now - 16)) / 1000);
      last = now;
      open += (goal - open) * (1 - Math.exp(-dt * 5.5));
      if (Math.abs(goal - open) < 0.0008) open = goal;
      el.style.setProperty("--open", open.toFixed(4));
      raf = open === goal ? 0 : requestAnimationFrame(tick);
      if (!raf) last = 0;
    };
    const measure = () => {
      const r = el.getBoundingClientRect();
      const h = window.innerHeight;
      // Starts when a fifth of the photo shows, done when its middle reaches the middle of the
      // screen. Doors that have opened stay open.
      const t = (h - r.top - r.height * 0.2) / (h * 0.5 + r.height * 0.3);
      goal = Math.max(goal, 0.3 + 0.7 * Math.min(1, Math.max(0, t)));
      if (goal !== open) raf ||= requestAnimationFrame(tick);
    };
    shut.current = () => {
      open = 0;
      el.style.setProperty("--open", "0");
      measure();
      raf ||= requestAnimationFrame(tick);
    };
    el.style.setProperty("--open", "0.3");
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      shut.current = () => {};
    };
  }, []);

  return (
    <div ref={root} className={`${s.doors} ${className}`} style={{ "--open": 1 } as CSSProperties}>
      <div className={s.doorTitle}>{title}</div>
      <div className={s.doorLayer} data-tone={tone}>
        <div className={s.doorPhoto}>{photo}</div>
        <div className={s.doorTitle} aria-hidden>
          {title}
        </div>
      </div>
    </div>
  );
}
