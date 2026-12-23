"use client";

import { useEffect, useRef } from "react";
import s from "./hotel.module.css";

/** A hairline that wanders behind a section and draws itself as the section scrolls by. */
export function Thread({ d, box }: { d: string; box: string }) {
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = path.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let far = 0;
    const run = () => {
      raf = 0;
      const r = el.ownerSVGElement?.getBoundingClientRect();
      if (!r) return;
      far = Math.max(far, Math.min(1, (window.innerHeight * 0.95 - r.top) / r.height));
      el.style.strokeDashoffset = String(1 - Math.max(0, far));
    };
    const ask = () => {
      raf ||= requestAnimationFrame(run);
    };
    run();
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
    };
  }, []);

  return (
    <svg className={s.thread} viewBox={box} preserveAspectRatio="none" aria-hidden>
      <path ref={path} d={d} pathLength={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
