"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./travel.module.css";

const ROAD =
  "M0 214C60 210 90 196 140 190S230 206 290 176 370 74 440 66 520 118 580 126 660 96 720 104 800 176 870 180 960 134 1020 146 1100 206 1200 210";

const stops = [
  {
    at: 0.02,
    time: "8.10",
    name: "Uig, sea level",
    text: "Porridge, then boots on. Somebody always forgets the flask.",
  },
  {
    at: 0.36,
    time: "10.30",
    name: "The Quiraing, 290 m",
    text: "Engine off at the top. Two hours on foot under the cliffs.",
  },
  {
    at: 0.5,
    time: "13.00",
    name: "Staffin slip",
    text: "Smoked haddock pie from the van's own oven, tide permitting.",
  },
  {
    at: 0.61,
    time: "15.20",
    name: "Lealt Falls",
    text: "A short stop. Bring a coat, the spray comes sideways.",
  },
  {
    at: 0.98,
    time: "17.45",
    name: "Portree, the harbour",
    text: "Keys, hot bath, and dinner booked for eight people at seven.",
  },
];

/** The road of one day as a height line. Drag the van along it or pick a stop. */
export function Day() {
  const [at, setAt] = useState(stops[1].at);
  const path = useRef<SVGPathElement>(null);
  const van = useRef<SVGGElement>(null);
  const pos = useRef(stops[0].at);
  const near = stops.reduce((a, b) => (Math.abs(b.at - at) < Math.abs(a.at - at) ? b : a));

  useEffect(() => {
    const p = path.current;
    if (!p) return;
    const len = p.getTotalLength();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const step = () => {
      const d = at - pos.current;
      pos.current = still || Math.abs(d) < 0.0008 ? at : pos.current + d * 0.12;
      const l = pos.current * len;
      const a = p.getPointAtLength(Math.max(0, l - 5));
      const b = p.getPointAtLength(Math.min(len, l + 5));
      const tilt = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      van.current?.setAttribute(
        "transform",
        `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${tilt})`,
      );
      p.parentElement?.style.setProperty("--done", String(pos.current));
      if (pos.current !== at) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [at]);

  return (
    <section className={s.day} id="day" aria-labelledby="day-title">
      <div className={s.dayHead}>
        <h2 id="day-title">Day two on Skye</h2>
        <p>Forty-one miles in nine hours. Drag the van along the road.</p>
      </div>
      <div className={s.road}>
        <svg viewBox="0 0 1200 250" aria-hidden>
          <path className={s.hill} d={`${ROAD}V250H0Z`} />
          <path className={s.track} d={ROAD} ref={path} />
          <path className={s.driven} d={ROAD} pathLength={1} />
          <g ref={van} className={s.van}>
            <path d="M-26-9v-15q0-5 5-5h29q4 0 6 4l6 11q1 2 1 5z" />
            <path className={s.glass} d="M-20-24h9v7h-9zM-7-24h9v7h-9zM6-24h2l4 7H6z" />
            <circle cx="-15" cy="-7" r="5.5" />
            <circle cx="11" cy="-7" r="5.5" />
          </g>
        </svg>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(at * 1000)}
          aria-label="Time of day"
          aria-valuetext={`${near.time}, ${near.name}`}
          onChange={(e) => setAt(Number(e.target.value) / 1000)}
        />
      </div>
      <ol className={s.stops}>
        {stops.map((p) => (
          <li key={p.time} style={{ "--at": p.at } as CSSProperties}>
            <button type="button" aria-pressed={p === near} onClick={() => setAt(p.at)}>
              <time>{p.time}</time>
              <span>{p.name}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className={s.stopText} key={near.time} aria-live="polite">
        {near.text}
      </p>
    </section>
  );
}
