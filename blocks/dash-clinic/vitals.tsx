"use client";

import { useEffect, useRef, useState } from "react";
import s from "./dash-clinic.module.css";
import { clock, type Patient } from "./data";
import { along, outline, POINTS, radii } from "./shapes";

const LIMIT = 135;
const STEPS = 128;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

const barHeight = (v: number) => `${Math.max(9, ((v - 98) / 58) * 100).toFixed(2)}%`;
const heartY = (v: number) => 100 - ((v - 52) / 74) * 100;
const duration = (m: number) =>
  `${Math.floor(m / 60)} h ${String(Math.round(m) % 60).padStart(2, "0")}`;

function curve(v: ArrayLike<number>) {
  let d = "";
  for (let i = 0; i <= STEPS; i++) {
    const x = (i / STEPS) * 100;
    d += `${i ? "L" : "M"}${x.toFixed(2)} ${heartY(along(v, (i / STEPS) * (v.length - 1))).toFixed(2)}`;
  }
  return d;
}

/** Everything the cards draw, as one list of numbers that can glide to the next patient. */
function measure(p: Patient) {
  return [
    ...p.shapes.map(radii),
    p.pressure,
    p.heart,
    [
      p.pressure[p.pressure.length - 1],
      mean(p.pressure),
      Math.min(...p.heart),
      mean(p.heart),
      Math.max(...p.heart),
      p.weight,
      mean(p.sleep),
      ((p.age * 7) % 11) * 0.07 - 0.35,
    ],
  ];
}
const texts = (n: ArrayLike<number>) => [
  String(Math.round(n[0])),
  String(Math.round(n[1])),
  String(Math.round(n[2])),
  String(Math.round(n[3])),
  String(Math.round(n[4])),
  n[5].toFixed(1),
  duration(n[6]),
];
/** Seconds before each group starts to move: the change travels from card to card. */
const delays = [0, 0.05, 0.1, 0.15, 0, 0.05, 0];
const turns = [0.35, 0.2, 0.55, 0.12];

export function Vitals({ patient }: { patient: Patient }) {
  // The markup keeps the first patient's drawing; from then on the spring below moves it.
  const [first] = useState(() => measure(patient));
  const [hour, setHour] = useState(6);
  const box = useRef<HTMLElement>(null);
  const hourNow = useRef(6);
  const state = useRef<{ x: number[][]; v: number[][] } | null>(null);
  const paintMark = useRef(() => {});

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const shapes = [...el.querySelectorAll<SVGPathElement>("[data-shape]")];
    const bars = [...el.querySelectorAll<HTMLElement>("[data-bar]")];
    const lines = [...el.querySelectorAll<SVGPathElement>("[data-line]")];
    const numbers = [...el.querySelectorAll<HTMLElement>("[data-number]")];
    const mark = el.querySelector<HTMLElement>("[data-mark]");
    state.current ??= {
      x: first.map((g) => [...g]),
      v: first.map((g) => g.map(() => 0)),
    };
    const { x, v } = state.current;
    const goal = measure(patient);

    paintMark.current = () => {
      const beat = along(x[5], hourNow.current);
      if (mark) mark.style.top = `${heartY(beat)}%`;
      const label = el.querySelector("[data-beat]");
      if (label) label.textContent = String(Math.round(beat));
    };
    const paint = () => {
      const turn = x[6][7];
      shapes.forEach((path, i) => {
        path.setAttribute("d", outline(x[i], turns[i] + turn * (i % 2 ? -1 : 1)));
      });
      bars.forEach((bar, i) => {
        bar.style.height = barHeight(x[4][i]);
        bar.toggleAttribute("data-high", x[4][i] > LIMIT);
      });
      const d = curve(x[5]);
      for (const line of lines) line.setAttribute("d", d);
      const t = texts(x[6]);
      numbers.forEach((n, i) => {
        n.textContent = t[i];
      });
      paintMark.current();
    };

    let frame = 0;
    let before = 0;
    let time = 0;
    const settle = () => {
      goal.forEach((g, k) => {
        x[k] = [...g];
        v[k].fill(0);
      });
      paint();
    };
    const tick = (at: number) => {
      const dt = Math.min(0.032, before ? (at - before) / 1000 : 0.016);
      before = at;
      time += dt;
      let busy = false;
      goal.forEach((g, k) => {
        // Shapes swing a little past their goal; charts and numbers do not.
        const stiff = k < 4 ? 120 : 150;
        const damp = k < 4 ? 13 : 23;
        for (let half = 0; half < 2; half++)
          for (let i = 0; i < g.length; i++) {
            const wait = delays[k] + (k < 4 ? 0 : (i / g.length) * 0.16);
            if (time < wait) {
              busy = true;
              continue;
            }
            v[k][i] += ((g[i] - x[k][i]) * stiff - v[k][i] * damp) * (dt / 2);
            x[k][i] += v[k][i] * (dt / 2);
            const small = k < 4 ? 0.0006 : 0.03;
            if (Math.abs(g[i] - x[k][i]) > small || Math.abs(v[k][i]) > small * 8) busy = true;
          }
      });
      if (busy && time < 4) {
        paint();
        frame = requestAnimationFrame(tick);
      } else settle();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) settle();
    else frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [patient, first]);

  const text = texts(first[6]);
  const spot = (hour / (patient.heart.length - 1)) * 100;
  const change = patient.change;

  return (
    <section ref={box} className={s.cards} aria-label={`Measurements of ${patient.name}`}>
      <article className={s.card} data-tone="butter">
        <Shape r={first[0]} turn={turns[0] + first[6][7]} />
        <h2>Blood pressure</h2>
        <dl className={s.values}>
          <div>
            <dd data-number>{text[0]}</dd>
            <dt>this morning</dt>
          </div>
          <div>
            <dd data-number>{text[1]}</dd>
            <dt>average</dt>
          </div>
        </dl>
        <div className={s.bars} aria-hidden="true">
          {first[4].map((v, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: fourteen fixed places
              key={i}
              data-bar
              data-high={v > LIMIT ? "" : undefined}
              style={{ height: barHeight(v) }}
            />
          ))}
        </div>
        <p className={s.hint}>Two weeks. Black is above {LIMIT}.</p>
      </article>

      <article className={s.card} data-tone="pink">
        <Shape r={first[1]} turn={turns[1] - first[6][7]} />
        <h2>Heart rate</h2>
        <dl className={s.values}>
          <div>
            <dd data-number>{text[2]}</dd>
            <dt>lowest</dt>
          </div>
          <div>
            <dd data-number>{text[3]}</dd>
            <dt>average</dt>
          </div>
          <div>
            <dd data-number>{text[4]}</dd>
            <dt>highest</dt>
          </div>
        </dl>
        <div className={s.chart}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path data-line d={curve(first[5])} className={s.rest} />
            <path
              data-line
              d={curve(first[5])}
              style={{ clipPath: `inset(-20px ${100 - spot}% -20px -4px)` }}
            />
          </svg>
          <span className={s.markLine} style={{ left: `${spot}%` }} aria-hidden="true">
            <span data-mark className={s.mark} style={{ top: `${heartY(along(first[5], 6))}%` }} />
          </span>
          <input
            type="range"
            min={0}
            max={patient.heart.length - 1}
            step={0.25}
            value={hour}
            aria-label="Time of day"
            aria-valuetext={`${Math.round(along(patient.heart, hour))} beats a minute at ${clock(360 + hour * 60)}`}
            onChange={(e) => {
              hourNow.current = Number(e.target.value);
              setHour(hourNow.current);
              paintMark.current();
            }}
          />
        </div>
        <p className={s.scale} aria-hidden="true">
          <span>6:00</span>
          <span className={s.reading} style={{ left: `clamp(92px, ${spot}%, calc(100% - 96px))` }}>
            <b data-beat>{Math.round(along(first[5], 6))}</b> at {clock(360 + hour * 60)}
          </span>
          <span>22:00</span>
        </p>
      </article>

      <article className={s.card} data-tone="lime">
        <Shape r={first[2]} turn={turns[2] + first[6][7]} />
        <h2>Weight</h2>
        <p className={s.big}>
          <span data-number>{text[5]}</span> kg
        </p>
        <p className={s.hint}>
          {change
            ? `${Math.abs(change).toFixed(1)} kg ${change < 0 ? "less" : "more"} than last visit`
            : "First time on our scale"}
        </p>
      </article>

      <article className={s.card} data-tone="sky">
        <Shape r={first[3]} turn={turns[3] - first[6][7]} />
        <h2>Sleep</h2>
        <p className={s.big}>
          <span data-number>{text[6]}</span>
        </p>
        <p className={s.hint}>A night, over the last week</p>
      </article>
    </section>
  );
}

function Shape({ r, turn }: { r: number[]; turn: number }) {
  return (
    <svg className={s.shape} viewBox="-110 -110 220 220" aria-hidden="true">
      <path data-shape data-points={POINTS} d={outline(r, turn)} />
    </svg>
  );
}
