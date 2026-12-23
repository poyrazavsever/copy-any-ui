"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { dishes } from "./dishes";
import s from "./menu.module.css";

const count = dishes.length;
const wrap = (i: number) => ((i % count) + count) % count;
/** Signed distance from the front of the wheel, the short way round. */
const distance = (i: number, turn: number) => {
  const d = wrap(i - turn);
  return d > count / 2 ? d - count : d;
};

const STEP = 26; // degrees between two dishes on the rim
const SPIN = 150; // extra degrees a plate turns on its own axis per step

export function DishWheel() {
  const stage = useRef<HTMLDivElement>(null);
  const plates = useRef<(HTMLDivElement | null)[]>([]);
  const photos = useRef<(HTMLImageElement | null)[]>([]);
  // `turn` counts dishes and is never wrapped, so the wheel can roll on in either direction.
  const wheel = useRef({ turn: 0, speed: 0, goal: 0, held: false, spread: 600 });
  const drag = useRef({ x: 0, from: 0, moved: 0, lastX: 0, lastT: 0, speed: 0 });
  const wake = useRef<() => void>(() => {});
  const [shown, setShown] = useState({ index: 0, way: 1 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const w = wheel.current;
    let frame = 0;
    let last = 0;
    let front = 0;
    let size = 0;
    let radius = 0;

    const place = () => {
      for (let i = 0; i < count; i++) {
        const plate = plates.current[i];
        const photo = photos.current[i];
        if (!plate || !photo) continue;
        const d = distance(i, w.turn);
        const angle = (d * STEP * Math.PI) / 180;
        const near = Math.max(0, 1 - Math.abs(d));
        const ease = near * near * (3 - 2 * near);
        const scale = 0.62 + 0.38 * ease;
        const x = Math.sin(angle) * radius;
        const y = (1 - Math.cos(angle)) * radius;
        plate.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        plate.style.zIndex = String(Math.round(ease * 10));
        plate.style.visibility = Math.abs(d) > 2.4 ? "hidden" : "visible";
        photo.style.transform = `rotate(${d * (STEP + SPIN)}deg)`;
      }
      const now = Math.round(w.turn);
      if (now !== front) {
        const way = now > front ? 1 : -1;
        front = now;
        setShown({ index: wrap(now), way });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      if (!w.held) {
        // A slightly loose spring gives the wheel some weight as it settles.
        w.speed += (58 * (w.goal - w.turn) - 12.4 * w.speed) * dt;
        w.turn += w.speed * dt;
      }
      const resting = Math.abs(w.goal - w.turn) < 0.0004 && Math.abs(w.speed) < 0.002;
      if (resting && !w.held) {
        w.turn = w.goal;
        w.speed = 0;
      }
      place();
      frame = (resting && !w.held) || w.held ? 0 : requestAnimationFrame(tick);
    };

    wake.current = () => {
      if (still.matches && !w.held) {
        w.turn = w.goal;
        w.speed = 0;
        place();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const measure = () => {
      const plate = plates.current[0];
      if (!plate) return;
      size = plate.offsetWidth;
      // Neighbours sit a fixed way out, half off the edge of the screen.
      w.spread = Math.max(size * 0.86, Math.min(el.clientWidth * 0.43, size * 1.2));
      radius = w.spread / Math.sin((STEP * Math.PI) / 180);
      place();
    };

    if (!still.matches) {
      w.turn = -1.6;
      front = 0;
    }
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    measure();
    front = 0;
    setShown({ index: 0, way: 1 });
    setReady(true);
    wake.current();

    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      resize.disconnect();
    };
  }, []);

  const roll = (by: number) => {
    wheel.current.goal = Math.round(wheel.current.goal) + by;
    wake.current();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    roll(event.key === "ArrowRight" ? 1 : -1);
  };

  const onDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const w = wheel.current;
    w.held = true;
    w.speed = 0;
    const { clientX: x, timeStamp } = event;
    drag.current = { x, from: w.turn, moved: 0, lastX: x, lastT: timeStamp, speed: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onMove = (event: PointerEvent) => {
    const w = wheel.current;
    const g = drag.current;
    if (!w.held) return;
    const dt = Math.max(1, event.timeStamp - g.lastT) / 1000;
    g.speed = g.speed * 0.6 + ((g.lastX - event.clientX) / w.spread / dt) * 0.4;
    g.lastX = event.clientX;
    g.lastT = event.timeStamp;
    g.moved = Math.max(g.moved, Math.abs(event.clientX - g.x));
    w.turn = g.from + (g.x - event.clientX) / w.spread;
    wake.current();
  };

  const onUp = (event: PointerEvent) => {
    const w = wheel.current;
    const g = drag.current;
    if (!w.held) return;
    w.held = false;
    if (g.moved < 6) {
      // A tap on a neighbour brings it to the front.
      const box = event.currentTarget.getBoundingClientRect();
      const side = (event.clientX - box.left - box.width / 2) / w.spread;
      w.goal = Math.round(w.goal) + (Math.abs(side) > 0.62 ? Math.sign(side) : 0);
    } else {
      const flick = event.timeStamp - g.lastT > 80 ? 0 : g.speed;
      w.speed = Math.max(-9, Math.min(9, flick));
      const start = Math.round(g.from);
      w.goal = Math.max(start - 2, Math.min(start + 2, Math.round(w.turn + w.speed * 0.16)));
    }
    wake.current();
  };

  const dish = dishes[shown.index];

  return (
    // biome-ignore lint/a11y/useSemanticElements: a carousel is a labelled group, there is no element for it
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Dishes"
      className={s.menu}
      onKeyDown={onKeyDown}
    >
      <div
        ref={stage}
        className={s.stage}
        data-ready={ready}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {dishes.map((d, i) => (
          <div
            key={d.id}
            ref={(node) => {
              plates.current[i] = node;
            }}
            className={s.plate}
            aria-hidden={i !== shown.index}
          >
            {/* biome-ignore lint/performance/noImgElement: a pre-cut local plate that is rotated every frame */}
            <img
              ref={(node) => {
                photos.current[i] = node;
              }}
              src={`/sections/menu/${d.id}.webp`}
              alt={`${d.name}, seen from above`}
              width={1000}
              height={1000}
              draggable={false}
            />
          </div>
        ))}
      </div>

      <div className={s.info} aria-live="polite" data-way={shown.way > 0 ? "next" : "back"}>
        <div className={s.about}>
          <h3 key={dish.id} className={s.swap}>
            {dish.name}
          </h3>
          <p key={dish.about} className={s.swap}>
            {dish.about}
          </p>
        </div>
        <p className={s.price}>
          <span key={dish.id} className={s.swap}>
            €{dish.price}
          </span>
        </p>
      </div>

      <button type="button" className={s.prev} aria-label="Previous dish" onClick={() => roll(-1)}>
        <ArrowLeft aria-hidden="true" />
      </button>
      <button type="button" className={s.next} aria-label="Next dish" onClick={() => roll(1)}>
        <ArrowRight aria-hidden="true" />
      </button>
    </div>
  );
}
