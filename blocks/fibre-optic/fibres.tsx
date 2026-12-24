"use client";

import { useEffect, useRef } from "react";
import { createBundle } from "./bundle";
import s from "./fibre-optic.module.css";

export function Fibres() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest("main");
    if (!canvas || !hero) return;
    const css = getComputedStyle(canvas);
    const bundle = createBundle(
      canvas,
      css.getPropertyValue("--sec-bg"),
      css.getPropertyValue("--sec-bg-lit"),
    );
    if (!bundle) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let shown = true;
    let slow = 0;
    const top = () => {
      const box = canvas.getBoundingClientRect();
      const title = hero.querySelector("h1")?.getBoundingClientRect();
      return title ? (title.top - box.top) / box.height : 0.5;
    };
    bundle.resize(top());
    bundle.move(0);
    bundle.draw();

    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 0.016;
      last = now;
      // Pixels are given up before the movement gets rough.
      slow = dt > 0.024 && dt < 0.2 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24) {
        slow = 0;
        bundle.ease(top());
      }
      bundle.move(Math.min(dt, 0.033));
      bundle.draw();
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (shown && !document.hidden && !calm.matches) frame = requestAnimationFrame(tick);
    };

    const point = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      bundle.point((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
    };
    const press = (e: PointerEvent) => {
      if (calm.matches || (e.target as Element).closest("a")) return;
      point(e);
      bundle.burst();
    };
    const lift = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") bundle.leave();
    };
    const size = new ResizeObserver(() => {
      bundle.resize(top());
      bundle.draw();
    });
    const seen = new IntersectionObserver(([e]) => {
      shown = e.isIntersecting;
      run();
    });
    size.observe(canvas);
    seen.observe(canvas);
    hero.addEventListener("pointermove", point);
    hero.addEventListener("pointerdown", press);
    hero.addEventListener("pointerup", lift);
    hero.addEventListener("pointercancel", bundle.leave);
    hero.addEventListener("pointerleave", bundle.leave);
    document.addEventListener("visibilitychange", run);
    calm.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
      hero.removeEventListener("pointermove", point);
      hero.removeEventListener("pointerdown", press);
      hero.removeEventListener("pointerup", lift);
      hero.removeEventListener("pointercancel", bundle.leave);
      hero.removeEventListener("pointerleave", bundle.leave);
      document.removeEventListener("visibilitychange", run);
      calm.removeEventListener("change", run);
    };
  }, []);

  return (
    <div aria-hidden="true">
      <canvas ref={ref} className={s.light} />
    </div>
  );
}
