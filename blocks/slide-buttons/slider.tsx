"use client";

import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { type Scene, scenes, WIDTH } from "./scenes";
import s from "./slide-buttons.module.css";

export type Thing = keyof typeof scenes;

/**
 * How each thing handles. `lag` is its weight in seconds behind the finger, `stick` how far you have to
 * pull before it comes loose, `spring` and `damp` how it goes home, `finish` how long the ending takes.
 */
const feel: Record<
  Thing,
  { travel: number; lag: number; stick: number; spring: number; damp: number; finish: number }
> = {
  kettle: { travel: 330, lag: 0.075, stick: 0.03, spring: 85, damp: 15, finish: 1.4 },
  plug: { travel: 368, lag: 0.04, stick: 0.015, spring: 130, damp: 15, finish: 1.3 },
  match: { travel: 352, lag: 0.028, stick: 0.02, spring: 190, damp: 20, finish: 1.1 },
  bolt: { travel: 378, lag: 0.075, stick: 0.05, spring: 120, damp: 24, finish: 0.5 },
  stamp: { travel: 416, lag: 0.035, stick: 0, spring: 170, damp: 15, finish: 0.75 },
  curtain: { travel: 396, lag: 0.09, stick: 0, spring: 60, damp: 12, finish: 1.2 },
};

const HOLD = 2.6;

type Props = {
  thing: Thing;
  label: string;
  done: string;
  /** Called once the slide has gone all the way. */
  onDone?: () => void;
};

export function Slider({ thing, label, done, onDone }: Props) {
  const f = feel[thing];
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<Scene>({ p: 0, end: 0, v: 0, time: 0, back: false });
  const [finished, setFinished] = useState(false);
  const live = useRef({
    p: 0,
    v: 0,
    aim: 0,
    end: 0,
    time: 0,
    loose: false,
    mode: "rest" as "rest" | "hand" | "keys" | "home" | "over" | "done" | "back",
    wait: 0,
    from: 0,
    start: 0,
    frame: 0,
    last: 0,
    calm: false,
  });

  const run = useCallback(() => {
    const l = live.current;
    if (l.frame) return;
    l.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - l.last) / 1000));
      l.last = now;
      const before = l.p;
      if (l.mode === "hand" || l.mode === "keys") {
        const gap = l.aim - l.p;
        if (Math.abs(gap) > f.stick) l.loose = true;
        const to = l.loose ? l.aim : l.p + gap * 0.2;
        l.p += (to - l.p) * (1 - Math.exp(-dt / (l.calm ? 0.001 : f.lag)));
        l.v = (l.p - before) / dt;
        if (l.p > 0.985) l.mode = "over";
        if (l.mode === "keys") {
          l.wait += dt;
          if (l.wait > 6) l.mode = "home";
        }
      } else if (l.mode === "home" || l.mode === "over") {
        const goal = l.mode === "over" ? 1 : 0;
        // Two half steps keep the stiff springs calm on slow screens.
        for (let i = 0; i < 2; i++) {
          l.v += ((goal - l.p) * f.spring - l.v * f.damp) * (dt / 2);
          l.p += l.v * (dt / 2);
        }
        if (l.mode === "home" && l.p < 0) {
          l.p = 0;
          l.v = Math.abs(l.v) < 0.12 ? 0 : -l.v * 0.28;
        }
        if (l.mode === "over" && (l.p >= 0.996 || l.calm)) {
          l.p = 1;
          l.v = 0;
          l.wait = 0;
          l.mode = "done";
          setFinished(true);
          onDone?.();
        }
        if (l.mode === "home" && (l.calm || (l.p < 0.002 && Math.abs(l.v) < 0.02))) {
          l.p = l.v = 0;
          l.mode = "rest";
        }
      } else if (l.mode === "done") {
        l.end = l.calm ? 1 : Math.min(1, l.end + dt / f.finish);
        l.wait += dt;
        if (l.wait > HOLD + f.finish) {
          l.mode = "back";
          l.wait = 0;
          setFinished(false);
        }
      } else if (l.mode === "back") {
        l.wait += dt / 0.85;
        const u = l.calm ? 1 : Math.min(1, l.wait);
        const e = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
        l.p = 1 - e;
        l.end = Math.max(0, 1 - u * 2.4);
        if (u >= 1) {
          l.p = l.end = 0;
          l.mode = "rest";
        }
      }
      l.time += dt;
      setView({
        p: l.p,
        end: l.end,
        v: Math.max(-1, Math.min(1, l.v / 2.4)),
        time: l.time,
        back: l.mode === "back",
      });
      const idle =
        l.mode === "rest" || (l.mode === "hand" && Math.abs(l.aim - l.p) < 0.0005 && !l.v);
      l.frame = idle ? 0 : requestAnimationFrame(step);
      if (idle) setView({ p: l.p, end: l.end, v: 0, time: l.time, back: l.mode === "back" });
    };
    l.frame = requestAnimationFrame(step);
  }, [f, onDone]);

  // A small tug when it first comes into view shows that the thing is loose.
  useEffect(() => {
    const l = live.current;
    l.calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = box.current;
    if (!el) return;
    let timer = 0;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        if (l.calm) return;
        const order = Array.from(el.parentElement?.children ?? []).indexOf(el);
        timer = window.setTimeout(
          () => {
            if (l.mode !== "rest") return;
            l.v = f.damp * 0.075;
            l.mode = "home";
            run();
          },
          350 + order * 110,
        );
      },
      { threshold: 0.9 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(l.frame);
      l.frame = 0;
    };
  }, [f, run]);

  const free = () => !["done", "back", "over"].includes(live.current.mode);

  const letGo = () => {
    const l = live.current;
    if (l.mode !== "hand") return;
    l.mode = l.p > 0.9 ? "over" : "home";
    run();
  };

  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = {
      ArrowRight: 0.1,
      ArrowUp: 0.1,
      ArrowLeft: -0.1,
      ArrowDown: -0.1,
      PageUp: 0.3,
      PageDown: -0.3,
      Home: -1,
      End: 1,
      Enter: 1,
      " ": 1,
    };
    if (!(e.key in step)) return;
    e.preventDefault();
    if (!free()) return;
    const l = live.current;
    const from = l.mode === "keys" ? l.aim : l.p;
    l.aim = Math.max(0, Math.min(1, Math.round((from + step[e.key]) * 10) / 10));
    l.loose = true;
    l.wait = 0;
    l.mode = l.aim === 0 ? "home" : "keys";
    run();
  };

  const Draw = scenes[thing];
  const percent = Math.round(Math.max(0, Math.min(1, view.p)) * 100);

  return (
    <div
      ref={box}
      className={s.slider}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={finished ? done : `${percent} percent`}
      data-thing={thing}
      data-done={finished ? "" : undefined}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        if (e.button || !free()) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const l = live.current;
        l.mode = "hand";
        l.start = e.clientX;
        l.from = l.aim = l.p;
        l.loose = l.p > 0.02;
        run();
      }}
      onPointerMove={(e) => {
        const l = live.current;
        if (l.mode !== "hand" || !box.current) return;
        const range = (box.current.clientWidth * f.travel) / WIDTH;
        l.aim = Math.max(0, Math.min(1, l.from + (e.clientX - l.start) / range));
        run();
      }}
      onPointerUp={letGo}
      onPointerCancel={letGo}
    >
      <Draw {...view} label={label} done={done} />
      <span className={s.hidden} role="status">
        {finished ? done : ""}
      </span>
    </div>
  );
}
