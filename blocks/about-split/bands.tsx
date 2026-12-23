"use client";

import { useEffect, useRef } from "react";
import s from "./about-split.module.css";

/** Pixels per second when nobody touches anything. */
const DRIFT = 16;
/** Neighbouring rows run against each other, each at its own pace. */
const PACE = [1, -0.72, 1.18, -0.9, 0.8, -1.1, 0.95];

export function Bands({ rows }: { rows: [solid: string, outline: string][] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const strips = [...el.querySelectorAll<HTMLElement>("[data-strip]")];
    const ring = el.closest("section")?.querySelector<SVGGElement>("[data-spin]");
    let widths: number[] = [];
    const measure = () => {
      widths = strips.map((x) => (x.firstElementChild as HTMLElement).offsetWidth);
    };
    const sizes = new ResizeObserver(measure);
    for (const x of strips) sizes.observe(x);
    measure();

    let raf = 0;
    let last = 0;
    let travel = 0;
    // The bands arrive fast and settle, like a press winding down.
    let push = 1500;
    let heading = 1;
    let scroll = window.scrollY;
    let drag: { x: number; t: number } | null = null;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      if (y !== scroll) {
        push += (y - scroll) * 5;
        scroll = y;
      }
      push = Math.max(-2600, Math.min(2600, push));
      if (!drag) push *= Math.exp(-1.9 * dt);
      if (Math.abs(push) > 40) heading = Math.sign(push);
      travel += (drag ? 0 : push + DRIFT * heading) * dt;
      strips.forEach((x, i) => {
        const w = widths[i] || 1;
        const at = travel * PACE[i % PACE.length] - i * 310;
        x.style.transform = `translate3d(${(((at % w) + w) % w) - w}px,0,0)`;
      });
      ring?.setAttribute("transform", `rotate(${(travel * 0.16) % 360} 80 80)`);
      raf = requestAnimationFrame(frame);
    };

    const down = (e: PointerEvent) => {
      if (e.button) return;
      drag = { x: e.clientX, t: e.timeStamp };
      push = 0;
      el.setPointerCapture(e.pointerId);
      el.dataset.held = "";
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dt = Math.max(1, e.timeStamp - drag.t) / 1000;
      travel += dx;
      push = push * 0.6 + (dx / dt) * 0.4;
      drag = { x: e.clientX, t: e.timeStamp };
    };
    const up = (e: PointerEvent) => {
      // Held still before letting go: no throw.
      if (drag && e.timeStamp - drag.t > 90) push = 0;
      drag = null;
      delete el.dataset.held;
    };
    // On a page that is too short to scroll, the wheel still moves the bands.
    const wheel = (e: WheelEvent) => {
      const page = document.documentElement;
      if (page.scrollHeight <= page.clientHeight + 1) push += e.deltaY * 3;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    window.addEventListener("wheel", wheel, { passive: true });

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      last = performance.now();
      scroll = window.scrollY;
      raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      sizes.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      window.removeEventListener("wheel", wheel);
    };
  }, []);

  return (
    <div ref={root} className={s.band} aria-hidden="true">
      <div className={s.sheet}>
        {rows.map(([solid, outline]) => (
          <div key={outline} className={s.row}>
            <div className={s.strip} data-strip>
              {["a", "b", "c", "d"].map((k) => (
                <span key={k} className={s.pair}>
                  <b>{solid}</b>
                  <i>{outline}</i>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
