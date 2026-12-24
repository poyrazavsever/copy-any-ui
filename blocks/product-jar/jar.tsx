"use client";

import { type RefObject, useEffect, useRef } from "react";
import { GlassBack, Label } from "./art";
import { broth } from "./broth";
import s from "./product-jar.module.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The jar on the panel. `heat` is read on every frame, from 0 to 4, so the slider can glide. */
export function Jar({ heat, level }: { heat: RefObject<number>; level: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const jar = useRef<HTMLDivElement>(null);
  const lid = useRef<SVGSVGElement>(null);
  const still = useRef(() => {});

  useEffect(() => {
    const el = canvas.current;
    const box = jar.current;
    const cap = lid.current;
    const oil = el && broth(el);
    if (!el || !box || !cap || !oil) return;
    let frame = 0;
    let last = 0;
    let seen = true;
    let was = heat.current;
    let stir = 0;
    let lean = 0;
    let swing = 0;
    let time = 0;

    const step = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
      last = now;
      time += dt;
      const h = heat.current / 4;
      // Moving the slider jolts the jar: it stirs the oil and rocks on its base.
      const push = heat.current - was;
      was = heat.current;
      stir = Math.min(5, stir + Math.abs(push) * 1.6) * Math.exp(-dt * 1.5);
      swing += push * 26 - (lean * 190 + swing * 9) * dt;
      lean += swing * dt;
      lean = Math.max(-7, Math.min(7, lean));
      const boil = Math.max(0, h - 0.55) / 0.45;
      const shiver = Math.sin(time * 47) * boil * 0.22;
      box.style.transform = `rotate(${(lean + shiver).toFixed(3)}deg)`;
      const hop = Math.max(0, Math.sin(time * 19) * Math.sin(time * 7.3)) * boil;
      cap.style.transform = `translateY(${(-hop * 1.5).toFixed(2)}%) rotate(${(Math.sin(time * 23) * boil * 0.9).toFixed(2)}deg)`;
      oil.draw(dt, h, stir, -lean * 3.2);
      frame = seen ? requestAnimationFrame(step) : 0;
    };
    still.current = () => {
      if (calm()) oil.draw(0.016, heat.current / 4, 0, 0);
    };

    const size = new ResizeObserver(() => {
      oil.resize(box.clientWidth);
      oil.draw(0, heat.current / 4, 0, 0);
    });
    size.observe(box);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !frame && !calm()) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    });
    watch.observe(box);
    return () => {
      size.disconnect();
      watch.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
      seen = false;
    };
  }, [heat]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: with less motion, a new level is a new still
  useEffect(() => still.current(), [level]);

  return (
    <div className={s.jarSpot}>
      <span className={s.shadow} />
      <div ref={jar} className={s.jar}>
        <svg viewBox="0 0 600 720" aria-hidden="true">
          <GlassBack />
        </svg>
        <canvas ref={canvas} />
        <svg viewBox="0 0 600 720" aria-hidden="true">
          <Label heat={level} />
          <use href="#jar-front" width="600" height="720" />
        </svg>
        <svg ref={lid} className={s.lid} viewBox="0 0 600 720" aria-hidden="true">
          <use href="#jar-lid" width="600" height="720" />
        </svg>
      </div>
    </div>
  );
}
