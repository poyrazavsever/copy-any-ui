"use client";

import { useEffect, useRef } from "react";
import s from "./talk-therapy.module.css";

/** A band of light that crosses the wall while the page is scrolled. It follows slowly and then rests. */
export function Light() {
  const band = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = band.current;
    const wall = el?.parentElement;
    if (!el || !wall || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let now = 0;
    let frame = 0;
    const goal = () => Math.min(1, Math.max(0, window.scrollY / (wall.clientHeight || 1)));
    const step = () => {
      const to = goal();
      now += (to - now) * 0.06;
      const rest = Math.abs(to - now) < 0.0005;
      if (rest) now = to;
      el.style.transform = `translate3d(${(now * 95).toFixed(3)}%, 0, 0)`;
      frame = rest ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (!frame && now !== goal()) frame = requestAnimationFrame(step);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className={s.light} ref={band} aria-hidden="true">
      <i />
      <i />
    </div>
  );
}
