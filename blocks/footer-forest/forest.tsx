"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./footer-forest.module.css";
import { forestView } from "./scene";

const times = ["Day", "Dusk", "Night"] as const;

/** Left alone for this long (seconds), the view comes to rest and the page goes quiet. */
const PATIENCE = 24;
/** The lamp jumps to a link this close to the pointer. */
const PULL = 74;

export function Forest({
  brand,
  title,
  children,
}: {
  brand: ReactNode;
  title: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(1);
  const wanted = useRef(1);
  const wake = useRef(() => {});

  useEffect(() => {
    wanted.current = time;
    wake.current();
  }, [time]);

  useEffect(() => {
    const el = root.current;
    const pane = canvas.current;
    const floor = ground.current;
    const view = pane && forestView(pane);
    if (!el || !pane || !floor || !view) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const links = [...floor.querySelectorAll("a")];

    const shares: number[] = times.map((_, i) => (i === wanted.current ? 1 : 0));
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };
    const spot = { x: 0, y: 0, vx: 0, vy: 0 };
    let hand: { x: number; y: number } | null = null;
    let focus: HTMLElement | null = null;
    let lit: HTMLElement | null = null;
    let quiet = 0;
    let clock = 40;
    let round = 0;
    let alone = 0;
    let last = 0;
    let frame = 0;
    let seen = true;
    let gone = false;
    let sharp = Math.min(1.5, devicePixelRatio || 1);
    let slow = 0;
    let boxes: { el: HTMLElement; x: number; y: number; r: number }[] = [];

    const light = (to: HTMLElement | null) => {
      if (lit === to) return;
      lit?.removeAttribute("data-lit");
      to?.setAttribute("data-lit", "");
      lit = to;
    };
    const nearest = (x: number, y: number) => {
      let best = PULL;
      let found: (typeof boxes)[number] | null = null;
      for (const b of boxes) {
        const d = Math.hypot(Math.max(0, Math.abs(x - b.x) - b.r), (y - b.y) * 1.6);
        if (d < best) {
          best = d;
          found = b;
        }
      }
      return found;
    };
    const boxOf = (a: HTMLElement | null) => boxes.find((b) => b.el === a);

    /** Where the lamp should point now: a focused link, the pointer, or its own slow round. */
    const aim = () => {
      const held = boxOf(focus);
      if (held) return held;
      if (hand) return nearest(hand.x, hand.y) ?? hand;
      if (still) return boxes[5] ?? { x: 0, y: 0 };
      // Its own round: it rests on a link, then swings to the next one.
      return boxes[(Math.floor(round / 2.6) * 4 + 5) % boxes.length] ?? { x: 0, y: 0 };
    };
    const paint = () =>
      view.draw({ clock, time: shares, lean: [lean.x, lean.y], spot: [spot.x, spot.y] });

    const step = (now: number) => {
      const real = now - (last || now - 16);
      last = now;
      const dt = Math.min(0.04, real / 1000);
      // Fewer pixels on a machine that cannot keep up.
      slow = real > 25 && real < 200 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40 && sharp > 0.6) {
        slow = 0;
        sharp = Math.max(0.6, sharp * 0.72);
        measure();
      }
      alone += dt;
      const calming = Math.max(0, Math.min(1, (PATIENCE - alone) / 4));
      clock += dt * calming;
      if (!hand && !focus && alone < PATIENCE) round += dt;
      if (hand && now - quiet > 6000) hand = null;
      let busy = false;
      for (let i = 0; i < 3; i++) {
        const to = i === wanted.current ? 1 : 0;
        shares[i] = still ? to : shares[i] + (to - shares[i]) * (1 - Math.exp(-dt * 2.6));
        busy ||= Math.abs(to - shares[i]) > 0.001;
      }
      const to = aim();
      if (still) Object.assign(spot, { x: to.x, y: to.y });
      else {
        // Heavy lamp on a good bearing: quick to follow, no wobble.
        const [k, d] = hand || focus ? [90, 17] : [10, 6.2];
        spot.vx += ((to.x - spot.x) * k - spot.vx * d) * dt;
        spot.vy += ((to.y - spot.y) * k - spot.vy * d) * dt;
        spot.x += spot.vx * dt;
        spot.y += spot.vy * dt;
        const ease = 1 - Math.exp(-dt * 3);
        lean.x += (lean.toX - lean.x) * ease;
        lean.y += (lean.toY - lean.y) * ease;
      }
      light(boxOf(focus)?.el ?? nearest(spot.x, spot.y)?.el ?? null);
      paint();
      const asleep = alone > PATIENCE && !busy && Math.hypot(spot.vx, spot.vy) < 0.5;
      frame = (still && !busy) || asleep ? 0 : requestAnimationFrame(step);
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

    const measure = () => {
      const home = el.getBoundingClientRect();
      const base = floor.getBoundingClientRect().top - home.top;
      view.size(el.clientWidth, el.clientHeight, base, sharp);
      boxes = links.map((a) => {
        const b = a.getBoundingClientRect();
        return {
          el: a,
          x: b.left - home.left + b.width / 2,
          y: b.top - home.top + b.height / 2,
          r: b.width / 2,
        };
      });
    };
    let later = 0;
    const first = () => {
      measure();
      const { x, y } = aim();
      Object.assign(spot, { x, y });
      step(performance.now());
      pane.dataset.on = "";
    };
    const fit = new ResizeObserver(() => {
      clearTimeout(later);
      later = window.setTimeout(() => {
        measure();
        paint();
        start();
      }, 120);
    });
    first();
    fit.observe(el);
    fit.observe(floor);
    document.fonts.ready.then(() => !gone && measure());
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
      else stop();
    });
    eye.observe(el);

    const move = (e: PointerEvent) => {
      const home = el.getBoundingClientRect();
      hand = { x: e.clientX - home.left, y: e.clientY - home.top };
      quiet = performance.now();
      if (!still && e.pointerType === "mouse") {
        lean.toX = (hand.x / home.width - 0.5) * 1.5;
        lean.toY = (hand.y / home.height - 0.5) * 0.8;
      }
      start();
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hand = null;
      lean.toX = 0;
      lean.toY = 0;
    };
    const enter = (e: FocusEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      focus = a?.matches(":focus-visible") && links.includes(a) ? a : null;
      start();
    };
    const out = () => {
      focus = null;
      start();
    };
    const hide = () => (document.hidden ? stop() : start());
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", enter);
    el.addEventListener("focusout", out);
    document.addEventListener("visibilitychange", hide);
    return () => {
      gone = true;
      wake.current = () => {};
      stop();
      light(null);
      clearTimeout(later);
      fit.disconnect();
      eye.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", enter);
      el.removeEventListener("focusout", out);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  return (
    <footer className={s.footer} ref={root} data-time={times[time].toLowerCase()}>
      <div aria-hidden="true">
        <canvas className={s.view} ref={canvas} />
      </div>
      <div className={s.sky}>
        {brand}
        <h2>{title}</h2>
        <fieldset className={s.times}>
          <legend>Time of day</legend>
          {times.map((t, i) => (
            <label key={t}>
              <input
                type="radio"
                name="forest-time"
                checked={time === i}
                onChange={() => setTime(i)}
              />
              <span>{t}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={s.ground} ref={ground}>
        {children}
      </div>
    </footer>
  );
}
