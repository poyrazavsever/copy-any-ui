"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * Walks the page through one day. Sets --day (0 to 1 over the whole page) on the wrapper, and
 * --pass (0 to 1 while an element crosses the screen) on everything marked data-pass.
 */
export function Day({ children, className }: { children: ReactNode; className: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const passes = [...el.querySelectorAll<HTMLElement>("[data-pass]")];
    let raf = 0;
    const run = () => {
      raf = 0;
      const h = window.innerHeight;
      const max = document.documentElement.scrollHeight - h;
      el.style.setProperty("--day", (max > 0 ? window.scrollY / max : 0).toFixed(4));
      for (const p of passes) {
        const r = p.getBoundingClientRect();
        if (r.bottom < -50 || r.top > h + 50) continue;
        const from = p.dataset.pass === "top" ? 0 : h;
        const t = (from - r.top) / (from + r.height);
        p.style.setProperty("--pass", Math.min(1, Math.max(0, t)).toFixed(4));
      }
    };
    const ask = () => {
      raf ||= requestAnimationFrame(run);
    };
    run();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <div ref={root} className={className} id="top">
      {children}
    </div>
  );
}
