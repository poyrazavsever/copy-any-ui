"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { type Clock, type Paint, useClock } from "./clock";
import s from "./dash-moon.module.css";
import { moonPainter } from "./moon";
import {
  moonAge,
  moonAtTen,
  moonLit,
  onMap,
  planets,
  southAtTen,
  sun,
  sunHeight,
  tide,
  venus,
} from "./sky";
import { FIGURES, inTheSouth } from "./stars";

export const hourText = (hour: number) => {
  const minutes = Math.round(hour * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
};

const f = (v: number) => v.toFixed(1);
/** Reads #abc as well as #aabbcc: builds shorten colours. */
const unhex = (hex: string) => {
  const h = hex.trim().slice(1);
  const wide = h.length < 6 ? [...h].map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => Number.parseInt(wide.slice(i, i + 2), 16));
};

type Live = Record<string, string>;
type Props = { clock: Clock; day: number; first: number };

function Card({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <article className={s.card}>
      <h2>{title}</h2>
      {children}
      <p>{note}</p>
    </article>
  );
}

function Dial({ children }: { children?: ReactNode }) {
  return (
    <svg className={s.dial} viewBox="-100 -100 200 200" aria-hidden="true">
      <circle className={s.faint} r="96" />
      <path className={s.faint} d="M0-96v10M0 96v-10M-96 0h10M96 0h-10" />
      {children}
    </svg>
  );
}

/** Sets path data or other attributes on the marked parts of a drawing while the date moves. */
function useDrawing(clock: Clock, draw: (day: number, speed: number) => Live[]) {
  const group = useRef<SVGGElement>(null);
  const paint: Paint = (day, speed) => {
    const parts = group.current?.querySelectorAll("[data-live]");
    if (!parts) return;
    draw(day, speed).forEach((all, i) => {
      for (const name in all) parts[i]?.setAttribute(name, all[name]);
    });
  };
  useClock(clock, paint);
  return group;
}

/* ---------- the Moon ---------- */

function moonNote(day: number) {
  const age = moonAge(day);
  if (age < 6.6 || age > 353.4) return "New tonight";
  if (Math.abs(age - 180) < 6.6) return "Full tonight";
  return `${Math.round(moonLit(day) * 100)}% lit, ${age < 180 ? "growing" : "shrinking"}`;
}

export function Moon({ clock, day }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<(age: number) => void>(undefined);
  useEffect(() => {
    if (!canvas.current) return;
    const ink = getComputedStyle(canvas.current);
    paint.current = moonPainter(
      canvas.current,
      unhex(ink.getPropertyValue("--sec-fg")),
      unhex(ink.getPropertyValue("--sec-sheet")),
    );
    paint.current?.(moonAge(clock.day));
  }, [clock]);
  useClock(clock, (now) => paint.current?.(moonAge(now)));
  return (
    <Card title="Moon" note={moonNote(day)}>
      <div className={s.moon}>
        <Dial />
        <canvas ref={canvas} width={360} height={360} />
      </div>
    </Card>
  );
}

/* ---------- the planets ---------- */

const ring = (i: number) => 20 + i * 10.2;

const drawPlanets = (day: number): Live[] =>
  planets(day).map(({ angle }, i) => {
    const a = (angle * Math.PI) / 180;
    return { cx: f(ring(i) * Math.cos(a)), cy: f(-ring(i) * Math.sin(a)) };
  });

const NAMES = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
const SIZES = [2.6, 3.2, 4.4, 3, 5, 4.4, 3.6, 3.6];

export function Planets({ clock, day, first }: Props) {
  const group = useDrawing(clock, drawPlanets);
  const away = venus(day);
  const seen = Math.abs(away) < 9 ? "lost in sunlight" : away > 0 ? "after sunset" : "before dawn";
  return (
    <Card title="Planets" note={`Venus ${seen}`}>
      <svg className={s.dial} viewBox="-100 -100 200 200" aria-hidden="true">
        {NAMES.map((name, i) => (
          <circle key={name} className={i === 7 ? s.faint : s.orbit} r={ring(i)} />
        ))}
        <circle className={s.accent} r="8" />
        <g ref={group}>
          {drawPlanets(first).map((at, i) => (
            <circle
              key={NAMES[i]}
              data-live=""
              className={i === 2 ? s.earth : s.dot}
              r={SIZES[i]}
              {...at}
            />
          ))}
        </g>
      </svg>
    </Card>
  );
}

/* ---------- the stars ---------- */

/** The rim of the map cuts the haze above the horizon away. */
const WIDE = 116;

function drawSky(day: number): Live[] {
  const south = southAtTen(day);
  let lines = "";
  let dots = "";
  for (const { stars, lines: runs } of FIGURES) {
    const at = stars.map(([hour, dec]) => {
      const { x, y } = onMap(hour * 15, dec, south);
      return { x: x * WIDE, y: y * WIDE, far: Math.hypot(x, y) > 1.3 };
    });
    for (const run of runs)
      for (let i = 1; i < run.length; i++) {
        const a = at[run[i - 1]];
        const b = at[run[i]];
        if (!a.far && !b.far) lines += `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`;
      }
    for (const a of at) if (!a.far) dots += `M${f(a.x)} ${f(a.y)}h.01`;
  }
  const { ra, dec } = moonAtTen(day);
  const m = onMap(ra, dec, south);
  return [{ d: lines }, { d: dots }, { cx: f(m.x * WIDE), cy: f(m.y * WIDE) }];
}

export function Sky({ clock, day, first }: Props) {
  const group = useDrawing(clock, drawSky);
  const [lines, dots, moon] = drawSky(first);
  const bright = sunHeight(day, 22) > -6;
  return (
    <Card
      title="Sky at 22:00"
      note={bright ? "Too light for most stars" : `${inTheSouth(southAtTen(day))} in the south`}
    >
      <Dial>
        <clipPath id="moon-horizon">
          <circle r="95.5" />
        </clipPath>
        <g ref={group} clipPath="url(#moon-horizon)" className={s.stars} data-bright={bright}>
          <path data-live="" className={s.figure} {...lines} />
          <path data-live="" className={s.star} {...dots} />
          <circle data-live="" className={s.accent} r="6" {...moon} />
        </g>
      </Dial>
    </Card>
  );
}

/* ---------- the Sun ---------- */

function drawSun(day: number): Live[] {
  const { rise, set, noon } = sun(day);
  const x = (hour: number) => (hour - 12) * 8;
  const y = (hour: number) => -sunHeight(day, hour) * 1.25;
  const run = (from: number, to: number) => {
    let d = "";
    for (let i = 0; i <= 24; i++) {
      const hour = from + ((to - from) * i) / 24;
      d += `${i ? "L" : "M"}${f(x(hour))} ${f(y(hour))}`;
    }
    return d;
  };
  return [
    { d: `${run(0, rise)}${run(set, 24)}` },
    { d: run(rise, set) },
    { d: `M${f(x(rise))} 1h.01M${f(x(set))} 1h.01` },
    { cx: f(x(noon)), cy: f(y(noon)) },
  ];
}

export function Sun({ clock, day, first }: Props) {
  const group = useDrawing(clock, drawSun);
  const [night, light, ends, noon] = drawSun(first);
  const { rise, set } = sun(day);
  return (
    <Card title="Sun" note={`Up ${hourText(rise)} to ${hourText(set)}`}>
      <Dial>
        <clipPath id="moon-day">
          <circle r="95.5" />
        </clipPath>
        <path className={s.orbit} d="M-96 0H96" />
        <g ref={group} clipPath="url(#moon-day)">
          <path data-live="" className={s.dashed} {...night} />
          <path data-live="" className={s.line} {...light} />
          <path data-live="" className={s.star} {...ends} />
          <circle data-live="" className={s.accent} r="8" {...noon} />
        </g>
      </Dial>
    </Card>
  );
}

/* ---------- the sea ---------- */

const LAYERS = [0, 1, 2, 3, 4, 5];
const PARTS = [...LAYERS.map((k) => `wave ${k}`), "first high", "second high"];

function drawSea(day: number, speed: number): Live[] {
  const { at, highs } = tide(day);
  // The water leans while the date is pulled along.
  const lean = Math.max(-0.22, Math.min(0.22, speed * 0.012));
  const y = (x: number, k: number) =>
    k * 13.5 - at(x / 8 + 12) * 14 * (1 - k * 0.15) + x * lean * (1 - k * 0.12);
  const waves = LAYERS.map((k) => {
    let d = "";
    for (let x = -96; x <= 96; x += 6) d += `${x > -96 ? "L" : "M"}${x} ${f(y(x, k))}`;
    return { d };
  });
  const marks = [0, 1].map((i) => {
    const x = ((highs[i] ?? 40) - 12) * 8;
    return { cx: f(x), cy: f(y(x, 0)) };
  });
  return [...waves, ...marks];
}

export function Tides({ clock, day, first }: Props) {
  const group = useDrawing(clock, drawSea);
  const drawn = drawSea(first, 0);
  return (
    <Card title="Tides" note={`High ${tide(day).highs.map(hourText).join(" and ")}`}>
      <Dial>
        <clipPath id="moon-sea">
          <circle r="95.5" />
        </clipPath>
        <g ref={group} clipPath="url(#moon-sea)">
          {drawn.map((all, i) =>
            i < LAYERS.length ? (
              <path key={PARTS[i]} data-live="" className={i ? s.orbit : s.line} {...all} />
            ) : (
              <circle key={PARTS[i]} data-live="" className={s.accent} r="6" {...all} />
            ),
          )}
        </g>
      </Dial>
    </Card>
  );
}
