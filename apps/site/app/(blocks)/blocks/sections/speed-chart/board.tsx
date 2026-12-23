"use client";

import { ArrowUp } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { data, efforts, format, type Range } from "./data";
import s from "./speed-chart.module.css";
import { Springs } from "./springs";

const COUNT = 7;
const TICKS = 41;
const PULSE_LOW = 48;
const PULSE_HIGH = 58;
const columns = Array.from({ length: COUNT }, (_, i) => i);
const ticks = Array.from({ length: TICKS }, (_, i) => i);
const counters = ["pace", "km", "pulse", "time", "goal"] as const;

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth line through the points, flat at every knot so it never overshoots a value. */
function curve(points: [number, number][]) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const m = (ax + bx) / 2;
    d += ` C${m} ${ay} ${m} ${by} ${bx} ${by}`;
  }
  return d;
}

export function Board() {
  const root = useRef<HTMLDivElement>(null);
  const plot = useRef<SVGSVGElement>(null);
  const springs = useRef<Springs | null>(null);
  const ready = useRef(false);
  const [range, setRange] = useState<Range>("week");
  const [picked, setPicked] = useState<number | null>(null);
  const d = data[range];

  /** Sends every value to a range. Each chart starts a little after the one before it. */
  const send = useCallback((next: Range) => {
    const sp = springs.current;
    if (!sp) return;
    const r = data[next];
    const goals: [string, number, { wait?: number; k?: number; c?: number }][] = [
      ["km", r.total, { k: 90, c: 19 }],
      ["pace", r.pace, { wait: 0.1, k: 90, c: 19 }],
      ["goal", r.goal, { wait: 0.16, k: 80, c: 18 }],
      ["pulse", r.pulseAverage, { wait: 0.2, k: 90, c: 19 }],
      ["time", r.minutes, { wait: 0.28, k: 90, c: 19 }],
    ];
    columns.forEach((i) => {
      goals.push([`bar${i}`, r.km[i] / r.max, { wait: i * 0.055, k: 150, c: 14.5 }]);
      goals.push([`dot${i}`, r.pulse[i], { wait: 0.16 + i * 0.045, k: 130, c: 12 }]);
    });
    ticks.forEach((i) => {
      const on = (i + 0.5) / TICKS <= r.goal / 100 ? 1 : 0;
      goals.push([`tick${i}`, on, { wait: 0.12 + i * 0.016, k: 260, c: 20 }]);
    });
    efforts.forEach((_, i) => {
      goals.push([`part${i}`, r.effort[i], { wait: 0.3 + i * 0.06, k: 140, c: 15 }]);
    });
    for (const [key, to, how] of goals) {
      if (still()) sp.set(key, to);
      else sp.to(key, to, how);
    }
    if (still()) sp.draw();
    else sp.start();
  }, []);

  useEffect(() => {
    const el = root.current;
    const svg = plot.current;
    if (!el || !svg) return;
    const all = <T extends Element>(q: string) => [...el.querySelectorAll<T & HTMLElement>(q)];
    const bars = all("[data-bar]");
    const marks = all<SVGLineElement>("[data-tick]");
    const parts = all("[data-part]");
    const dots = all<SVGCircleElement>("[data-dot]");
    const path = svg.querySelector("path");
    const numbers = counters.map(
      (key) => [key, el.querySelector(`[data-count="${key}"]`)] as const,
    );
    let w = 1;
    let h = 1;

    const sp = new Springs((get) => {
      for (const [i, bar] of bars.entries())
        bar.style.setProperty("--v", get(`bar${i}`).toFixed(4));
      for (const [i, mark] of marks.entries()) {
        const v = get(`tick${i}`);
        mark.style.opacity = (0.2 + 0.8 * Math.min(1, Math.max(0, v))).toFixed(3);
        mark.style.transform = `scaleY(${(0.78 + 0.22 * v).toFixed(3)})`;
      }
      for (const [i, part] of parts.entries())
        part.style.flexGrow = Math.max(0.01, get(`part${i}`)).toFixed(2);
      const points = columns.map((i): [number, number] => {
        const t = (get(`dot${i}`) - PULSE_LOW) / (PULSE_HIGH - PULSE_LOW);
        return [((i + 0.5) / COUNT) * w, h - Math.max(-0.05, t) * h];
      });
      svg.dataset.ready = "";
      path?.setAttribute("d", curve(points));
      for (const [i, dot] of dots.entries())
        dot.setAttribute("transform", `translate(${points[i][0]} ${points[i][1]})`);
      for (const [key, node] of numbers) if (node) node.textContent = format[key](get(key));
    });
    springs.current = sp;

    const size = new ResizeObserver(() => {
      w = svg.clientWidth || 1;
      h = svg.clientHeight || 1;
      sp.draw();
    });
    // Starts flat; the first look at the section raises everything.
    for (const i of columns) sp.set(`dot${i}`, PULSE_LOW + 4);
    size.observe(svg);

    if (still()) {
      ready.current = true;
      send("week");
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return sp.stop();
        if (ready.current) return sp.start();
        ready.current = true;
        send("week");
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => {
      ready.current = false;
      sp.stop();
      size.disconnect();
      io.disconnect();
    };
  }, [send]);

  const choose = (next: Range) => {
    setRange(next);
    setPicked(null);
    send(next);
  };

  const pick = (i: number | null) => {
    if (i === picked) return;
    setPicked(i);
    const sp = springs.current;
    if (!sp) return;
    const km = i === null ? d.total : d.km[i];
    const pulse = i === null ? d.pulseAverage : d.pulse[i];
    if (still()) {
      sp.set("km", km);
      sp.set("pulse", pulse);
      sp.draw();
      return;
    }
    sp.to("km", km, { k: 320, c: 34 });
    sp.to("pulse", pulse, { k: 320, c: 34 });
    sp.start();
  };

  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - box.left) / box.width) * COUNT);
    pick(Math.min(COUNT - 1, Math.max(0, i)));
  };

  const say = (i: number) => `${d.long[i]}, ${d.km[i] ? `${d.km[i]} kilometres` : "rest day"}`;

  return (
    <div ref={root} className={s.wrap}>
      <header className={s.head}>
        <h2 id="speed-chart-title" className={s.title} aria-live="polite">
          <span key={range}>{d.title}</span>
        </h2>
        <fieldset className={s.toggle} data-range={range}>
          <legend className={s.srOnly}>Show</legend>
          {(["week", "month"] as const).map((r) => (
            <label key={r}>
              <input
                type="radio"
                name="speed-range"
                value={r}
                checked={range === r}
                onChange={() => choose(r)}
              />
              {r === "week" ? "Week" : "Month"}
            </label>
          ))}
        </fieldset>
      </header>

      <div className={s.grid}>
        <article className={s.tile} data-tile="distance">
          <div className={s.top}>
            <h3 className={s.label} key={`${range}-${picked}`}>
              {picked === null ? "Distance" : d.long[picked]}
            </h3>
            <p className={s.huge}>
              <span data-count="km">{format.km(d.total)}</span> <small>km</small>
            </p>
          </div>
          <div className={s.chart}>
            <ol className={s.scale} key={range} aria-hidden="true">
              {d.ticks.map((t) => (
                <li key={t} style={{ "--at": t / d.max } as CSSProperties}>
                  {t}
                </li>
              ))}
            </ol>
            <div
              className={s.bars}
              role="slider"
              tabIndex={0}
              aria-label="Distance per day"
              aria-valuemin={1}
              aria-valuemax={COUNT}
              aria-valuenow={(picked ?? COUNT - 1) + 1}
              aria-valuetext={picked === null ? `${d.total} kilometres in all` : say(picked)}
              data-picking={picked !== null || undefined}
              onPointerDown={scrub}
              onPointerMove={scrub}
              onPointerLeave={() => pick(null)}
              onPointerCancel={() => pick(null)}
              onBlur={() => pick(null)}
              onKeyDown={(e) => {
                const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
                if (step) {
                  e.preventDefault();
                  const from = picked ?? (step > 0 ? -1 : COUNT);
                  pick(Math.min(COUNT - 1, Math.max(0, from + step)));
                } else if (e.key === "Home" || e.key === "End") {
                  e.preventDefault();
                  pick(e.key === "Home" ? 0 : COUNT - 1);
                } else if (e.key === "Escape") pick(null);
              }}
            >
              {columns.map((i) => (
                <div key={i} className={s.column} data-on={picked === i || undefined}>
                  <span className={s.track}>
                    <span data-bar={i} />
                  </span>
                  <span className={s.day} key={range}>
                    {d.short[i]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className={s.tile} data-tile="pace">
          <h3 className={s.label}>Pace</h3>
          <div>
            <p className={s.huge}>
              <ArrowUp aria-hidden="true" />
              <span data-count="pace">{format.pace(d.pace)}</span>
            </p>
            <p className={s.note} key={range}>
              {d.paceNote}
            </p>
          </div>
        </article>

        <article className={s.tile} data-tile="goal">
          <h3 className={s.label}>Goal</h3>
          <svg className={s.gauge} viewBox="0 0 300 156" aria-hidden="true" focusable="false">
            {ticks.map((i) => (
              <g key={i} transform={`translate(150 150) rotate(${-90 + (i / (TICKS - 1)) * 180})`}>
                <line data-tick={i} y1={-143} y2={-103} />
              </g>
            ))}
          </svg>
          <p className={s.reached}>
            <strong data-count="goal">{format.goal(d.goal)}</strong>
            <span key={range}>{d.goalNote}</span>
          </p>
        </article>

        <article className={s.tile} data-tile="pulse">
          <div className={s.row}>
            <h3 className={s.label}>Resting pulse</h3>
            <p className={s.big}>
              <span data-count="pulse">{format.pulse(d.pulseAverage)}</span> <small>bpm</small>
            </p>
          </div>
          <div className={s.plot}>
            <svg ref={plot} aria-hidden="true" focusable="false">
              <path />
              {columns.map((i) => (
                <circle key={i} data-dot={i} data-on={picked === i || undefined} r={6} />
              ))}
            </svg>
          </div>
        </article>

        <article className={s.tile} data-tile="effort">
          <div className={s.row}>
            <h3 className={s.label}>Time moving</h3>
            <p className={s.big}>
              <span data-count="time">{format.time(d.minutes)}</span>
            </p>
          </div>
          <ul className={s.parts}>
            {efforts.map((name, i) => (
              <li key={name} data-part={i} style={{ flexGrow: d.effort[i] }}>
                <span aria-hidden="true" />
                {name}
                <b className={s.srOnly}> {d.effort[i]}%</b>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}
