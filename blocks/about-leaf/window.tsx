"use client";

import { Hand } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./about-leaf.module.css";
import { makePane, type Pane } from "./glass";

/** The misted window. Move over it or drag a finger to wipe; the button does it for you. */
export function Window({ still: drawing, children }: { still: ReactNode; children: ReactNode }) {
  const frame = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sweep = useRef(() => {});
  const [works, setWorks] = useState(false);

  useEffect(() => {
    const el = frame.current;
    const sheet = canvas.current;
    if (!el || !sheet) return;
    const colour = getComputedStyle(el).getPropertyValue("--sec-mist").trim();
    const mist = [1, 3, 5].map((i) => Number.parseInt(colour.slice(i, i + 2), 16) / 255);
    let pane: Pane | null = null;
    let gone = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tick = 0;
    let last = 0;
    let seen = true;
    let from: number[] | null = null;
    /** How far the button's own hand has come, 0 to 1. */
    let auto = -1;

    const reach = () => Math.max(44, Math.min(84, el.clientWidth * 0.055));
    const path = (t: number) => [
      el.clientWidth * (0.5 + 0.52 * Math.sin(t * Math.PI * 5 - Math.PI / 2)),
      el.clientHeight * (0.1 + 0.82 * t),
    ];
    const step = (now: number) => {
      if (!pane) return;
      const dt = Math.min(0.05, (now - (last || now - 16)) / 1000);
      last = now;
      if (auto >= 0) {
        const to = Math.min(1, auto + dt / 2.3);
        for (let i = 0; i < 4; i++)
          pane.wipe(
            path(auto + ((to - auto) * i) / 4),
            path(auto + ((to - auto) * (i + 1)) / 4),
            reach() * 1.5,
            i === 0,
          );
        auto = to < 1 ? to : -1;
      }
      const busy = pane.step(dt, still) || auto >= 0;
      tick = busy && seen && !document.hidden ? requestAnimationFrame(step) : 0;
      if (!tick) last = 0;
    };
    const wake = () => {
      if (pane && !tick && seen && !document.hidden) tick = requestAnimationFrame(step);
    };

    const here = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const down = (e: PointerEvent) => {
      from = here(e);
    };
    const move = (e: PointerEvent) => {
      const to = here(e);
      if (from && pane) pane.wipe(from, to, reach() * (e.buttons ? 1.25 : 1), !still);
      from = to;
      wake();
    };
    const leave = () => {
      from = null;
    };
    sweep.current = () => {
      if (!pane) return;
      if (still) {
        for (let i = 0; i < 60; i++)
          pane.wipe(path(i / 60), path((i + 1) / 60), reach() * 1.5, false);
      } else auto = 0;
      wake();
    };

    let size = "";
    let later = 0;
    const words = () => {
      const r = el.getBoundingClientRect();
      const boxes = ["h1", "header + p", "nav"].flatMap((q) => {
        const range = document.createRange();
        const word = el.querySelector(q);
        if (!word) return [0, 0, 0, 0];
        range.selectNodeContents(word);
        const b = range.getBoundingClientRect();
        return [
          (b.left - r.left) / r.width,
          (b.top - r.top) / r.height,
          (b.right - r.left) / r.width,
          (b.bottom - r.top) / r.height,
        ];
      });
      pane?.words(boxes);
    };
    const fit = () => {
      if (!pane) return;
      const [w, h] = [el.clientWidth, el.clientHeight];
      // A phone's address bar comes and goes; that is no reason to paint again.
      if (size && Number(size.split(" ")[0]) === w && Math.abs(Number(size.split(" ")[1]) - h) < 90)
        return words();
      size = `${w} ${h}`;
      pane.size(w, h, Math.min(1.5, devicePixelRatio || 1, 2400 / w));
      words();
    };
    const watch = new ResizeObserver(() => {
      clearTimeout(later);
      later = window.setTimeout(fit, size ? 120 : 0);
    });
    const lost = () => {
      delete sheet.dataset.on;
      setWorks(false);
    };
    sheet.addEventListener("webglcontextlost", lost);
    // The drawn leaves stay until the graphics card has really made its first picture.
    makePane(sheet, mist as [number, number, number]).then(async (made) => {
      if (!made) return;
      if (gone) return made.free();
      pane = made;
      fit();
      if (!(await made.drawn()) || gone) return;
      sheet.dataset.on = "";
      setWorks(true);
      watch.observe(el);
      document.fonts.ready.then(() => !gone && words());
    });
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    eye.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);
    document.addEventListener("visibilitychange", wake);
    return () => {
      gone = true;
      cancelAnimationFrame(tick);
      clearTimeout(later);
      watch.disconnect();
      eye.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
      document.removeEventListener("visibilitychange", wake);
      sheet.removeEventListener("webglcontextlost", lost);
      pane?.free();
      pane = null;
    };
  }, []);

  return (
    <section className={s.window} ref={frame} aria-label="Mossley">
      <div aria-hidden="true">
        {drawing}
        <canvas className={s.pane} ref={canvas} />
      </div>
      {children}
      {/* Always in its place, so that nothing moves when the glass is ready. */}
      <button
        type="button"
        className={s.wipe}
        data-ready={works || undefined}
        onClick={() => sweep.current()}
      >
        <Hand size={20} strokeWidth={1.9} aria-hidden="true" />
        Wipe the glass
      </button>
    </section>
  );
}
