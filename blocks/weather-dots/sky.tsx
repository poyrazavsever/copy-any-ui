"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { clock, days, degrees, HOURS, START, spoken, tell, weeks } from "./data";
import { type Air, airAt, dotField, painterFor } from "./field";
import s from "./weather-dots.module.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const LAST = HOURS - 1;

export function Sky() {
  const [city, setCity] = useState(0);
  const [hour, setHour] = useState(START);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const week = weeks[city];
  const today = Math.floor(hour / 24);
  const words = tell(week, hour);

  const m = useRef({
    week,
    /** The strip, in hours. `goal` pulls it unless a finger holds it. */
    at: START,
    speed: 0,
    goal: START,
    held: false,
    moved: false,
    from: { x: 0, at: 0 },
    step: 150,
    hand: { x: -999, y: -999, vx: 0, vy: 0, breath: 0, t: 0 },
    wake: () => {},
  });

  useEffect(() => {
    const el = root.current;
    const board = canvas.current;
    if (!el || !board) return;
    const k = m.current;
    const field = dotField(
      painterFor(board, getComputedStyle(el).getPropertyValue("--sec-fg").trim()),
    );
    let air: Air | null = null;
    let frame = 0;
    let last = 0;
    let t = 40;
    let seen = true;

    const measure = () => {
      const box = el.getBoundingClientRect();
      const rect = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
      };
      const blocks = [...el.querySelectorAll("[data-words]")].map(rect);
      const bar = strip.current ? rect(strip.current) : { y: box.height };
      const cell = track.current?.children[1];
      k.step = cell?.getBoundingClientRect().width || 150;
      field.resize(
        {
          w: box.width,
          h: box.height,
          top: Math.max(...blocks.map((b) => b.y + b.h)),
          bottom: bar.y - 26,
          words: blocks,
        },
        Math.min(devicePixelRatio, 2),
      );
      show(0);
    };

    const show = (dt: number) => {
      const h = clamp(k.at, 0, LAST);
      // Far jumps blend straight into the new sky; short ones pass through the hours between.
      const far = Math.abs(k.goal - h) > 9 && !k.held;
      const spot = far ? k.goal : h;
      const a = airAt(k.week, Math.floor(spot));
      const b = airAt(k.week, Math.min(LAST, Math.ceil(spot)));
      const part = spot % 1;
      const now = air ?? { ...a };
      const soft = dt ? 1 - Math.exp(-dt * 4.2) : 1;
      for (const key of Object.keys(a) as (keyof Air)[]) {
        const mix =
          key === "arc" && a.night !== b.night
            ? part < 0.5
              ? a.arc
              : b.arc
            : a[key] + (b[key] - a[key]) * part;
        now[key] += (mix - now[key]) * soft;
      }
      air = now;
      field.draw(now, t, dt, k.hand, dt ? clamp(k.speed * -0.55, -28, 28) : 0);
      if (track.current) track.current.style.transform = `translate3d(${-k.at * k.step}px, 0, 0)`;
    };

    const tick = (time: number) => {
      const dt = Math.min(0.033, (time - last) / 1000 || 0.016);
      last = time;
      t += dt;
      if (!k.held) {
        k.speed += ((k.goal - k.at) * 90 - k.speed * 17) * dt;
        k.at += k.speed * dt;
        if (Math.abs(k.goal - k.at) < 0.002 && Math.abs(k.speed) < 0.02) {
          k.at = k.goal;
          k.speed = 0;
        }
      } else k.speed *= Math.exp(-dt * 6);
      const near = clamp(Math.round(k.at), 0, LAST);
      if (Math.abs(k.goal - k.at) < 9 || k.held) setHour(near);
      k.hand.breath *= Math.exp(-dt * 3.2);
      k.hand.vx *= Math.exp(-dt * 6);
      k.hand.vy *= Math.exp(-dt * 6);
      show(dt);
      frame = seen ? requestAnimationFrame(tick) : 0;
    };

    k.wake = () => {
      if (calm()) {
        cancelAnimationFrame(frame);
        frame = 0;
        if (!k.held) k.at = k.goal;
        k.speed = 0;
        setHour(clamp(Math.round(k.at), 0, LAST));
        show(0);
      } else if (!frame && seen) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const words of el.querySelectorAll("[data-words]")) ro.observe(words);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) k.wake();
    });
    io.observe(el);
    const slower = matchMedia("(prefers-reduced-motion: reduce)");
    slower.addEventListener("change", k.wake);
    measure();
    k.wake();
    return () => {
      ro.disconnect();
      io.disconnect();
      slower.removeEventListener("change", k.wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = (h: number) => {
    const k = m.current;
    k.goal = clamp(Math.round(h), 0, LAST);
    setHour(k.goal);
    k.wake();
  };

  const choose = (i: number) => {
    m.current.week = weeks[i];
    setCity(i);
    m.current.wake();
  };

  const blow = (e: PointerEvent, force = 0) => {
    const k = m.current.hand;
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const dt = Math.max(8, e.timeStamp - k.t) / 1000;
    if (dt < 0.2) {
      k.vx = k.vx * 0.6 + ((x - k.x) / dt) * 0.4;
      k.vy = k.vy * 0.6 + ((y - k.y) / dt) * 0.4;
    }
    k.breath = Math.min(1.7, Math.max(force, k.breath + Math.hypot(x - k.x, y - k.y) * 0.012));
    if (k.x < -900) k.breath = force;
    Object.assign(k, { x, y, t: e.timeStamp });
  };

  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    const k = m.current;
    k.held = true;
    k.moved = false;
    k.from = { x: e.clientX, at: k.at };
    k.speed = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.held = "";
    k.wake();
  };
  const pull = (e: PointerEvent) => {
    const k = m.current;
    if (!k.held) return;
    const dx = e.clientX - k.from.x;
    if (Math.abs(dx) > 5) k.moved = true;
    if (!k.moved) return;
    const was = k.at;
    const want = k.from.at - dx / k.step;
    // Past the ends it only gives a little.
    k.at = want < 0 ? want * 0.25 : want > LAST ? LAST + (want - LAST) * 0.25 : want;
    k.speed = k.speed * 0.7 + (k.at - was) * 60 * 0.3;
    if (calm()) k.wake();
  };
  const letGo = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (!k.held) return;
    k.held = false;
    delete e.currentTarget.dataset.held;
    if (k.moved) k.goal = clamp(Math.round(k.at + k.speed * 0.28), 0, LAST);
    else if (e.type === "pointerup" && track.current) {
      const x = e.clientX - track.current.getBoundingClientRect().left;
      k.goal = clamp(Math.floor((x + 1) / k.step), 0, LAST);
    } else k.goal = clamp(Math.round(k.at), 0, LAST);
    k.wake();
  };
  const keys = (e: KeyboardEvent) => {
    const now = m.current.goal;
    const to = {
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      PageUp: now + 24,
      PageDown: now - 24,
      Home: 0,
      End: LAST,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    goTo(to);
  };

  // Sideways scrolling on a trackpad moves the hours too.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const k = m.current;
      k.at = clamp(k.at + e.deltaX / k.step, 0, LAST);
      k.goal = clamp(Math.round(k.at + e.deltaX / 60), 0, LAST);
      k.wake();
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  return (
    <div
      ref={root}
      className={s.sky}
      onPointerMove={(e) => blow(e)}
      onPointerDown={(e) => blow(e, 1.7)}
    >
      <canvas ref={canvas} className={s.dots} />

      <header className={s.head}>
        <div data-words="" className={s.now}>
          <p className={s.temp}>
            {degrees(week.temps[hour]).slice(0, -1)}
            <span>°</span>
          </p>
          <fieldset className={s.cities}>
            <legend>City</legend>
            {weeks.map((w, i) => (
              <button
                key={w.name}
                type="button"
                aria-pressed={i === city}
                onClick={() => choose(i)}
              >
                {w.name}
              </button>
            ))}
          </fieldset>
        </div>
        <h1 data-words="" className={s.tell}>
          {words.first}
          <br />
          {words.rest}
          <strong>{words.strong}</strong>
        </h1>
      </header>

      <div className={s.time}>
        <div
          ref={strip}
          className={s.strip}
          role="slider"
          tabIndex={0}
          aria-label="Hour"
          aria-valuemin={0}
          aria-valuemax={LAST}
          aria-valuenow={hour}
          aria-valuetext={spoken(week, hour)}
          onPointerDown={grab}
          onPointerMove={pull}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onKeyDown={keys}
        >
          <div ref={track} className={s.track} aria-hidden="true">
            {week.temps.map((t, h) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the hour is the identity
              <div key={h} data-now={h === hour ? "" : undefined}>
                <span>{clock(h)}</span>
                <b>{degrees(t)}</b>
              </div>
            ))}
          </div>
        </div>
        <fieldset className={s.days}>
          <legend>Day</legend>
          {days.map((d, i) => (
            <button
              key={d}
              type="button"
              aria-pressed={i === today}
              onClick={() => goTo(i * 24 + (m.current.goal % 24))}
            >
              {d}
            </button>
          ))}
        </fieldset>
      </div>
    </div>
  );
}
