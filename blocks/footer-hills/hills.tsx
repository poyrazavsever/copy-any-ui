"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./footer-hills.module.css";
import { makeGrass, makeSky, TRAIL_POINTS } from "./gl";
import { hills, outline } from "./shape";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Half a turn of the sun is one evening. */
const HALF = Math.PI;

export function Hills({ word, children }: { word: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const field = useRef<HTMLCanvasElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const [day, setDay] = useState(0);
  const m = useRef({ at: 0, goal: 0, held: false, moved: 0, last: 0, start: 0 });
  const wake = useRef(() => {});

  useEffect(() => {
    const el = root.current;
    const air = sky.current;
    const land = field.current;
    if (!el || !air || !land) return;
    const k = m.current;
    const still = calm();
    const heaven = makeSky(air);
    const grass = makeGrass(land);
    if (heaven) air.dataset.on = "yes";
    if (grass) land.dataset.on = "yes";

    let frame = 0;
    let last = 0;
    let time = 12;
    let share = 0.6;
    let seen = false;
    let sharp = Math.min(devicePixelRatio || 1, 1.75);
    let slow = 0;
    let skip = false;
    let size = { w: 0, h: 0, unit: 0 };

    // Where the pointer has been: each mark presses the grass down, then lets it swing back.
    const marks = Array.from({ length: TRAIL_POINTS }, () => ({
      x: -999,
      y: -999,
      z: 0,
      v: 0,
      on: false,
    }));
    const trail = new Float32Array(TRAIL_POINTS * 3);
    let turn = 0;

    const paint = () => {
      const night = smooth(0.42, 0.6, k.at);
      heaven?.draw(time, k.at, night, share, (size.unit * 0.17) / (el.clientHeight || 1));
      grass?.draw(time, k.at, night, trail);
      el.style.setProperty("--night", `${(night * 100).toFixed(1)}%`);
      el.style.setProperty("--turn", `${(k.at * 180).toFixed(1)}deg`);
      el.style.setProperty("--moon", String(night.toFixed(3)));
    };

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const real = now - (last || now - 16);
      if (skip && real < 30) return;
      last = now;
      const dt = Math.min(0.05, real / 1000);
      // On a weak machine: fewer pixels first, then every other frame.
      slow = real > 26 && real < 200 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40) {
        slow = 0;
        if (sharp > 1) {
          sharp = 1;
          grass?.grow(size.w, size.h, size.unit, sharp);
        } else skip = true;
      }
      if (!still) time += dt;
      const gap = k.goal - k.at;
      if (gap)
        k.at =
          still || Math.abs(gap) < 0.001
            ? k.goal
            : k.at + gap * (1 - Math.exp(-dt * (k.held ? 16 : 3.2)));
      for (const [i, p] of marks.entries()) {
        const to = p.on ? 1 : 0;
        p.v += ((to - p.z) * (p.on ? 260 : 26) - p.v * (p.on ? 26 : 4.2)) * dt;
        p.z += p.v * dt;
        trail.set([p.x, p.y, p.z], i * 3);
      }
      paint();
      if (still && k.at === k.goal) stop();
    };
    const start = () => {
      if (!frame && seen && !document.hidden) {
        last = 0;
        frame = requestAnimationFrame(step);
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    wake.current = start;

    const measure = () => {
      const w = land.clientWidth;
      const h = land.clientHeight;
      const unit = Number.parseFloat(getComputedStyle(land).lineHeight);
      // The sky opens right under the links, however tall the screen is.
      const tall = el.clientHeight - (el.querySelector(`.${s.top}`)?.clientHeight ?? 0);
      share = clamp(tall / el.clientHeight, 0.2, 0.9);
      heaven?.size(air.clientWidth, air.clientHeight);
      if (w !== size.w || h !== size.h) grass?.grow(w, h, unit, sharp);
      size = { w, h, unit };
      paint();
    };
    let later = 0;
    const fit = new ResizeObserver(() => {
      clearTimeout(later);
      if (size.w) later = window.setTimeout(measure, 140);
      else measure();
    });
    fit.observe(el);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
      else stop();
    });
    eye.observe(el);

    const move = (e: PointerEvent) => {
      if (still) return;
      const box = land.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const now = marks[turn];
      if (y < -60) {
        now.on = false;
        return;
      }
      if (now.on && Math.hypot(x - now.x, y - now.y) < 34) return;
      // The mark under the pointer stays pressed; the one it left springs up again.
      now.on = false;
      turn = (turn + 1) % TRAIL_POINTS;
      Object.assign(marks[turn], { x, y, z: Math.max(0, now.z * 0.6), v: 0, on: true });
    };
    const leave = () => {
      marks[turn].on = false;
    };
    const lift = (e: PointerEvent) => e.pointerType !== "mouse" && leave();
    const hide = () => (document.hidden ? stop() : start());
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerup", lift);
    el.addEventListener("pointercancel", leave);
    el.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", hide);
    return () => {
      stop();
      clearTimeout(later);
      fit.disconnect();
      eye.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerup", lift);
      el.removeEventListener("pointercancel", leave);
      el.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  const go = (to: number) => {
    m.current.goal = clamp(to);
    setDay(m.current.goal);
    wake.current();
  };
  const angle = (e: { clientX: number; clientY: number }) => {
    const box = dial.current?.getBoundingClientRect();
    if (!box) return 0;
    return Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2);
  };
  const letGo = () => {
    const k = m.current;
    if (!k.held) return;
    k.held = false;
    if (k.moved < 0.08) go(k.start > 0.5 ? 0 : 1);
    // Half light is hard to read in: it settles on one side.
    else if (k.goal > 0.34 && k.goal < 0.7) go(k.goal > 0.5 ? 0.72 : 0.32);
  };
  const says =
    day < 0.2 ? "Midday" : day < 0.5 ? "Late afternoon" : day < 0.85 ? "Dusk" : "Evening";

  return (
    <footer className={s.footer} ref={root}>
      <div aria-hidden="true">
        <canvas className={s.sky} ref={sky} />
      </div>
      <div className={s.word} aria-hidden="true">
        <span>{word}</span>
      </div>
      <svg className={s.hill} viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        {hills.map((h) => (
          <path key={h.near} d={outline(h.crest)} />
        ))}
      </svg>
      <div aria-hidden="true">
        <canvas className={s.field} ref={field} />
      </div>

      <div className={s.top}>
        {children}
        <div className={s.time}>
          <div
            className={s.dial}
            ref={dial}
            role="slider"
            tabIndex={0}
            aria-label="Turn the sun"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(day * 100)}
            aria-valuetext={says}
            onPointerDown={(e) => {
              if (e.button) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const k = m.current;
              Object.assign(k, { held: true, moved: 0, last: angle(e), start: k.goal });
            }}
            onPointerMove={(e) => {
              const k = m.current;
              if (!k.held) return;
              const now = angle(e);
              const by = Math.atan2(Math.sin(now - k.last), Math.cos(now - k.last));
              k.last = now;
              k.moved += Math.abs(by);
              if (k.moved >= 0.08) go(k.goal + by / HALF);
            }}
            onPointerUp={letGo}
            onPointerCancel={letGo}
            onKeyDown={(e) => {
              const at = m.current.goal;
              const up = e.key === "ArrowRight" || e.key === "ArrowUp";
              const down = e.key === "ArrowLeft" || e.key === "ArrowDown";
              const stops = [0, 0.16, 0.32, 0.72, 0.86, 1];
              if (up) go(stops.find((v) => v > at + 0.01) ?? 1);
              else if (down) go(stops.findLast((v) => v < at - 0.01) ?? 0);
              else if (e.key === "Home") go(0);
              else if (e.key === "End") go(1);
              else if (e.key === "Enter" || e.key === " ") go(at > 0.5 ? 0 : 1);
              else return;
              e.preventDefault();
            }}
          >
            <svg viewBox="-32 -32 64 64" aria-hidden="true">
              <defs>
                <mask id="hills-moon">
                  <rect x="-32" y="-32" width="64" height="64" fill="#fff" />
                  <circle className={s.bite} r="11" fill="#000" />
                </mask>
              </defs>
              <g className={s.rays}>
                {Array.from({ length: 10 }, (_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: ten fixed rays
                  <path key={i} d="M0 -19V-26" transform={`rotate(${i * 36})`} />
                ))}
              </g>
              <circle r="12.5" mask="url(#hills-moon)" />
            </svg>
          </div>
          <span aria-hidden="true">{says}</span>
        </div>
      </div>
    </footer>
  );
}
