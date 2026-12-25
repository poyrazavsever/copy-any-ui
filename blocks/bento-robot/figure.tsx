"use client";

import { useEffect, useRef } from "react";

/** A number that counts up once, the first time it is seen. The page is served with the answer. */
export function Figure({ to, unit }: { to: number; unit: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const e = el.current;
    if (!e || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const eye = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      eye.disconnect();
      const begun = performance.now();
      frame = requestAnimationFrame(function step(now) {
        const t = Math.min(1, (now - begun) / 1300);
        e.textContent = `${Math.round(to * (1 - (1 - t) ** 4))}`;
        if (t < 1) frame = requestAnimationFrame(step);
      });
    });
    eye.observe(e);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(frame);
      e.textContent = `${to}`;
    };
  }, [to]);
  return (
    <>
      <span ref={el}>{to}</span>
      <small>{unit}</small>
    </>
  );
}
