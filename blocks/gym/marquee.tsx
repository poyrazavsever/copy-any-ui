"use client";

import { useEffect, useRef } from "react";
import s from "./gym.module.css";

const LINE = ["start light", "add a little", "write it down", "come back"];

/** A running line. It walks on its own and picks up the speed and direction of your scroll. */
export function Marquee() {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const row = track.current;
    if (!el || !row || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = 0;
    let x = 0;
    let push = 0;
    let lastY = window.scrollY;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      const y = window.scrollY;
      const v = dt ? (y - lastY) / dt : 0;
      lastY = y;
      push += (v * 0.55 - push) * Math.min(1, dt * 7);
      x -= (70 + push) * dt;
      const half = row.scrollWidth / 2;
      x = ((x % half) - half) % half;
      row.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      last = 0;
      lastY = window.scrollY;
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} className={s.marquee}>
      <p className={s.srOnly}>{LINE.join(", ")}.</p>
      <div ref={track} className={s.marqueeTrack} aria-hidden>
        {[0, 1, 2, 3].map((n) => (
          <span key={n}>
            {LINE.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
