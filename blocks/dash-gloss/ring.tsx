"use client";

import { type PointerEvent, useEffect, useRef } from "react";
import s from "./dash-gloss.module.css";
import { calm } from "./motion";
import { chromeSwirl } from "./swirl";

/** Left alone for this long (seconds), the coil stops drifting and the page goes quiet. */
const PATIENCE = 14;
/** Where the tip of the wire rests: to the right, a little above the middle. */
const TIP = -1.25;

/** The chrome coil. Push it and it leans and spins; it comes back to rest by itself. */
export function Ring({ done, label }: { done: number; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const goal = useRef(done);
  const wake = useRef(() => {});
  const hand = useRef({ held: false, x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0 });

  useEffect(() => {
    goal.current = done;
    wake.current();
  }, [done]);

  useEffect(() => {
    const el = canvas.current;
    const swirl = el && chromeSwirl(el);
    if (!el || !swirl) return;
    const still = calm();
    const h = hand.current;
    let shown = still ? goal.current : 0;
    let speed = 0;
    let drift = 0;
    let alone = 0;
    let last = 0;
    let frame = 0;
    let seen = true;

    const step = (now: number) => {
      const dt = Math.min(0.04, (now - (last || now - 16)) / 1000);
      last = now;
      if (still) shown = goal.current;
      else {
        // A light spring: the winding overshoots a hair, like something with mass.
        speed += ((goal.current - shown) * 46 - speed * 11.5) * dt;
        shown = Math.max(0, Math.min(1, shown + speed * dt));
        alone += dt;
        drift += dt * 0.09 * Math.max(0, Math.min(1, (PATIENCE - alone) / 3));
      }
      if (!h.held) {
        h.vx += (-h.ax * 14 - h.vx * 2.6) * dt;
        // Sideways it may turn all the way round before it settles.
        const rest = Math.round(h.ay / (Math.PI * 2)) * Math.PI * 2;
        h.vy += ((rest - h.ay) * 9 - h.vy * 1.7) * dt;
        h.ax += h.vx * dt;
        h.ay += h.vy * dt;
      }
      swirl.draw(shown, TIP - drift + shown * Math.PI * 20, h.ax - 0.56, h.ay + 0.2);
      el.dataset.on = "";
      const moving = h.held || Math.abs(h.vx) + Math.abs(h.vy) + Math.abs(h.ax) > 0.002;
      const winding = Math.abs(goal.current - shown) + Math.abs(speed) > 0.0004;
      frame = !moving && !winding && (still || alone > PATIENCE) ? 0 : requestAnimationFrame(step);
    };
    const start = () => {
      alone = 0;
      if (frame || !seen || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    wake.current = start;

    const fit = new ResizeObserver(() => {
      const sharp = Math.min(2, devicePixelRatio || 1);
      swirl.size(Math.round(el.clientWidth * sharp), Math.round(el.clientHeight * sharp));
      start();
    });
    fit.observe(el);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
      else stop();
    });
    eye.observe(el);
    const near = () => start();
    el.parentElement?.addEventListener("pointerenter", near);
    const hide = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", hide);
    return () => {
      wake.current = () => {};
      stop();
      fit.disconnect();
      eye.disconnect();
      el.parentElement?.removeEventListener("pointerenter", near);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  const grab = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(hand.current, { held: true, x: e.clientX, y: e.clientY, vx: 0, vy: 0 });
    wake.current();
  };
  const turn = (e: PointerEvent) => {
    const h = hand.current;
    if (!h.held) return;
    const dx = (e.clientX - h.x) * 0.011;
    const dy = (e.clientY - h.y) * 0.009;
    Object.assign(h, { x: e.clientX, y: e.clientY, vx: dy * 40, vy: dx * 40 });
    h.ay += dx;
    h.ax = Math.max(-1.1, Math.min(1.1, h.ax + dy));
  };
  const free = () => {
    hand.current.held = false;
  };

  return (
    <div
      className={s.ring}
      role="img"
      aria-label={label}
      onPointerDown={grab}
      onPointerMove={turn}
      onPointerUp={free}
      onPointerCancel={free}
    >
      <canvas ref={canvas} />
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="38" />
        <circle cx="50" cy="50" r="38" pathLength={1} strokeDasharray={`${done} 1`} />
      </svg>
    </div>
  );
}
