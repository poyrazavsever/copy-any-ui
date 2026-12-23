"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./steps.module.css";

export type Step = { title: string; text: string; icon: ReactNode };

/** The same journey twice: a wide wave for desktop, a tall swing for phones. Stops sit on the path. */
const routes = {
  wide: {
    box: [1440, 480],
    d: "M-20 226 C90 262 200 300 322 300 C540 300 560 64 740 64 C905 64 900 254 1016 254 C1118 254 1092 124 1204 118 C1262 115 1304 132 1340 158",
    stops: [
      [322, 300],
      [740, 64],
      [1204, 118],
    ],
  },
  tall: {
    box: [342, 690],
    d: "M36 -30 C36 0 36 20 36 48 L36 130 C36 226 306 168 306 270 L306 356 C306 452 36 396 36 498 L36 640",
    stops: [
      [36, 48],
      [306, 278],
      [36, 508],
    ],
  },
} as const;

type RouteName = keyof typeof routes;
const names = Object.keys(routes) as RouteName[];

/** Fraction of the path length closest to each stop. */
function locate(path: SVGPathElement, stops: readonly (readonly [number, number])[]) {
  const len = path.getTotalLength();
  const best = stops.map(() => ({ t: 0, d: Number.POSITIVE_INFINITY }));
  for (let i = 0; i <= 500; i++) {
    const p = path.getPointAtLength((len * i) / 500);
    stops.forEach(([x, y], k) => {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < best[k].d) best[k] = { t: i / 500, d };
    });
  }
  return best.map((b) => b.t);
}

export function Journey({ steps }: { steps: Step[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const go = useRef<(step: number) => void>(() => {});
  const [lit, setLit] = useState(0);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const parts = names.map((name) => {
      const line = el.querySelector<SVGPathElement>(`[data-line="${name}"]`);
      const marker = el.querySelector<SVGGElement>(`[data-marker="${name}"]`);
      if (!line || !marker) throw new Error("Journey markup is incomplete");
      return { line, marker, len: line.getTotalLength(), stops: locate(line, routes[name].stops) };
    });
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const tall = matchMedia("(max-width: 1099px)");
    const active = () => parts[names.indexOf(tall.matches ? "tall" : "wide")];

    // Position is counted in stops (0 start, 1..3 steps, 4 end) so both routes share it.
    let pos = 0;
    let speed = 0;
    let target = 0;
    let queue: number[] = [];
    let frame = 0;
    let last = 0;

    const draw = () => {
      const { line, marker, len, stops } = active();
      const marks = [0, ...stops, 1];
      const i = Math.min(Math.floor(pos), marks.length - 2);
      const t = marks[i] + (marks[i + 1] - marks[i]) * (pos - i);
      const p = line.getPointAtLength(t * len);
      line.style.strokeDashoffset = String(1 - t);
      marker.setAttribute("transform", `translate(${p.x} ${p.y})`);
      setLit(Math.min(3, Math.floor(pos + 0.06)));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      // Critically damped spring: it can be redirected mid-flight without a jump.
      const k = 46;
      speed += (k * (target - pos) - 2 * Math.sqrt(k) * speed) * dt;
      pos = Math.max(0, Math.min(4, pos + speed * dt));
      if (queue.length && Math.abs(target - pos) < 0.07) target = queue.shift() as number;
      const done = !queue.length && Math.abs(target - pos) < 0.0005 && Math.abs(speed) < 0.001;
      if (done) pos = target;
      draw();
      frame = done ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      if (still.matches) {
        pos = target = queue.pop() ?? target;
        queue = [];
        draw();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    go.current = (step) => {
      queue = [];
      target = step;
      run();
    };

    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true;
          target = 1;
          queue = [2, 3, 4];
        }
        if (e.isIntersecting && started) run();
        else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    tall.addEventListener("change", draw);
    draw();
    return () => {
      io.disconnect();
      tall.removeEventListener("change", draw);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={stage} className={s.stage}>
      {names.map((name) => {
        const { box, d } = routes[name];
        return (
          <svg
            key={name}
            className={`${s.route} ${s[name]}`}
            viewBox={`0 0 ${box[0]} ${box[1]}`}
            aria-hidden="true"
          >
            <path d={d} className={s.rail} />
            <path d={d} className={s.line} data-line={name} pathLength={1} />
            <g data-marker={name}>
              <circle r={name === "wide" ? 21 : 17} className={s.halo} />
              <circle r={name === "wide" ? 10 : 8.5} className={s.dot} />
            </g>
          </svg>
        );
      })}
      <ol className={s.steps}>
        {steps.map((step, i) => (
          <li key={step.title} className={s.step} data-step={i + 1} data-lit={lit > i || undefined}>
            <button
              type="button"
              className={s.tile}
              aria-label={`Go to step ${i + 1}: ${step.title}`}
              onClick={() => go.current(i + 1)}
            >
              {step.icon}
            </button>
            <div className={s.text}>
              <div className={s.name}>
                <span className={s.numeral} aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{step.title}</h3>
              </div>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
