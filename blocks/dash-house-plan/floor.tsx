"use client";

import { useEffect, useRef, useState } from "react";
import s from "./dash-house-plan.module.css";
import { flatHouse } from "./flat";
import { type Chair, fitHouse, type House, lightHouse, type Scene, type View } from "./light";
import { paintHouse } from "./paint";
import { at, type Booking, clock, free, GROUND, people, place, seats } from "./plan";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = { hour: number; list: Booking[]; picked: string; onPick: (seat: string) => void };

/** The plan itself: a lit picture on a canvas, with a real button over every place to sit. */
export function Floor({ hour, list, picked, onPick }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const under = useRef<HTMLCanvasElement>(null);
  const goal = useRef({ hour, list });
  const wake = useRef(() => {});
  const [view, setView] = useState<View | null>(null);

  useEffect(() => {
    goal.current = { hour, list };
    wake.current();
  }, [hour, list]);

  useEffect(() => {
    const el = canvas.current;
    const low = under.current;
    const room = scene.current;
    const box = frame.current;
    if (!el || !low || !room || !box) return;
    const sharp = Math.min(2, devicePixelRatio || 1);
    const still = calm();
    /** The plain painting first; the lit one takes over as soon as it can. */
    let flat: House | null = null;
    let house: House | null = null;
    let size: [number, number, number] = [1, 1, 1];
    let begun = false;
    let gone = false;
    let raf = 0;
    let last = 0;
    let seen = true;
    let age = 0;
    let dirty = true;
    const now: Scene = {
      hour: goal.current.hour,
      view: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
      lamps: seats.map(() => 0),
      chairs: seats.map((q) => q.spots.map((): Chair => ({ here: 0, who: null }))),
    };

    const step = (t: number) => {
      raf = 0;
      const shown = house ?? flat;
      if (!shown) return;
      const dt = Math.min(0.05, (t - (last || t - 16)) / 1000);
      last = t;
      age += dt;
      let busy = false;
      if (now.hour !== goal.current.hour) dirty = true;
      now.hour = goal.current.hour;
      seats.forEach((seat, n) => {
        const booked = at(goal.current.list, seat.id, now.hour);
        now.chairs[n].forEach((chair, i) => {
          const who = booked?.who[i] ?? null;
          // Whoever sat there gets up first, then the next one sits down.
          const leaving = chair.who !== who && chair.here > 0;
          if (!leaving) chair.who = who ?? chair.who;
          const to = leaving || !who ? 0 : 1;
          if (chair.here === to) return;
          busy = true;
          if (still) chair.here = to;
          else {
            chair.here += (to - chair.here) * (1 - Math.exp(-dt * (to ? 6 : 9)));
            if (Math.abs(to - chair.here) < 0.006) chair.here = to;
          }
          if (chair.here === 0) chair.who = null;
        });
        // The lamp waits for its owner; on the first look they come on one after the other.
        const ready = still || age > 0.15 + ((n * 5) % 14) * 0.07;
        const to = booked && ready && now.chairs[n][0].here > 0.45 ? 1 : 0;
        if (booked && !ready) busy = true;
        const from = now.lamps[n];
        if (from === to) return;
        busy = true;
        if (still) now.lamps[n] = to;
        else {
          now.lamps[n] = from + (to - from) * (1 - Math.exp(-dt * (to ? 4.2 : 8)));
          if (Math.abs(to - now.lamps[n]) < 0.008) now.lamps[n] = to;
        }
      });
      if (busy || dirty) shown.draw(now);
      dirty = false;
      if (busy) start();
    };
    const start = () => {
      if (raf || !seen || document.hidden || !(house ?? flat)) return;
      raf = requestAnimationFrame(step);
    };
    wake.current = () => {
      if (!raf) last = 0;
      start();
    };

    const take = async (ready: House | null) => {
      if (!ready || gone) return;
      ready.size(...size);
      ready.draw(now);
      if (!(await ready.drawn?.()) || gone) return;
      house = ready;
      house.size(...size);
      house.draw(now);
      el.dataset.on = "";
      dirty = true;
      wake.current();
    };
    /** The card gave up: back to the painting. */
    const lost = () => {
      house = null;
      delete el.dataset.on;
      flat?.size(...size);
      dirty = true;
      wake.current();
    };
    el.addEventListener("webglcontextlost", lost);
    const measure = () => {
      const all = room.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const fit = fitHouse({ x: b.left - all.left, y: b.top - all.top, w: b.width, h: b.height });
      now.view = fit;
      setView(fit);
      size = [all.width, all.height, sharp];
      if (!begun) {
        begun = true;
        const painted = paintHouse(Math.min(4096 / GROUND.w, Math.max(44, fit.scale * sharp)));
        flat = flatHouse(low, painted);
        lightHouse(el, painted).then(take);
      }
      (house ?? flat)?.size(...size);
      dirty = true;
      // Draw at once, so that the picture never blinks while the window is pulled.
      cancelAnimationFrame(raf);
      step(performance.now());
    };
    const fit = new ResizeObserver(measure);
    fit.observe(room);
    fit.observe(box);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake.current();
    });
    eye.observe(room);
    const show = () => wake.current();
    document.addEventListener("visibilitychange", show);
    return () => {
      gone = true;
      el.removeEventListener("webglcontextlost", lost);
      wake.current = () => {};
      cancelAnimationFrame(raf);
      fit.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", show);
    };
  }, []);

  return (
    <div className={s.scene} ref={scene}>
      <canvas ref={under} />
      <canvas ref={canvas} className={s.lit} />
      <div className={s.frame} ref={frame} />
      {view && (
        <ul className={s.spots} aria-label="Places on the floor">
          {seats.map((seat) => {
            const one = place(seat, seat.round ? -1.35 : -0.86, seat.round ? -1.35 : -0.44);
            const two = place(seat, seat.round ? 1.35 : 0.86, seat.round ? 1.35 : 1.12);
            const [x1, x2] = [one, two].map((p) => view.a * p.x + view.c * p.y + view.e);
            const [y1, y2] = [one, two].map((p) => view.b * p.x + view.d * p.y + view.f);
            const booked = at(list, seat.id, hour);
            const gap = free(list, seat.id, hour);
            const open = !booked && gap;
            const names = booked?.who.map((w) => people[w].name.split(" ")[0]).join(", ");
            const until = open ? `free until ${clock(gap.to)}` : "closed";
            return (
              <li
                key={seat.id}
                style={{
                  left: Math.min(x1, x2),
                  top: Math.min(y1, y2),
                  width: Math.abs(x2 - x1),
                  height: Math.abs(y2 - y1),
                }}
              >
                <button
                  type="button"
                  aria-pressed={picked === seat.id}
                  data-round={seat.round ? "" : undefined}
                  aria-label={`${seat.name}, ${seat.room}, ${names ?? until}`}
                  onClick={() => onPick(seat.id)}
                >
                  <span>{names ?? (open ? "Free" : "Closed")}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
