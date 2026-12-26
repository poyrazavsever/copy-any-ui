"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { clock, end, lasting, stops } from "./journey";
import s from "./night-train.module.css";
import { useTrip } from "./trip";

const [W, H] = [1300, 250];
const x = (km: number) => (km / end.km) * W;
/** Height of the railway above the sea, as the crow does not fly: up to the pass, down to the beach. */
const height = (km: number) => {
  const t = km / end.km;
  const rise = Math.exp(-(((t - 0.44) / 0.17) ** 2)) * 158;
  const plain = 34 * Math.exp(-((t / 0.3) ** 2)) * (1 + 0.35 * Math.sin(t * 40));
  const steps = 13 * Math.sin(t * 27 + 1) * Math.sin(t * Math.PI) ** 2;
  return 8 + rise + plain + steps + 26 * Math.exp(-(((t - 0.78) / 0.07) ** 2));
};
const y = (km: number) => H - 10 - height(km);
const points = Array.from({ length: 131 }, (_, i) => (i / 130) * end.km);
const way = points.map((km) => `${x(km).toFixed(1)} ${y(km).toFixed(1)}`).join("L");

export function Line() {
  const trip = useTrip();
  const [seen, setSeen] = useState("low-tarn");
  const stop = stops.find((p) => p.id === seen) ?? stops[0];
  const from = stops.find((p) => p.id === trip.from) ?? stops[0];
  const dot = useRef<SVGGElement>(null);
  const place = useRef(stop.km);

  /* The train runs along the hills to the stop you ask about. */
  useEffect(() => {
    const el = dot.current;
    if (!el) return;
    const [a, b] = [place.current, stop.km];
    const put = (km: number) => {
      place.current = km;
      el.setAttribute("transform", `translate(${x(km)} ${y(km)})`);
    };
    if (a === b || matchMedia("(prefers-reduced-motion: reduce)").matches) return put(b);
    const long = 500 + Math.abs(b - a) * 1.3;
    const begin = performance.now();
    let frame = requestAnimationFrame(function run(now) {
      const t = Math.min(1, (now - begin) / long);
      put(a + (b - a) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
      if (t < 1) frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [stop.km]);

  return (
    <section className={s.line} id="line" aria-labelledby="line-title">
      <div className={s.lineTop}>
        <h2 id="line-title">{end.km} kilometres while you sleep</h2>
        <div className={s.about} aria-live="polite">
          <h3>
            {stop.name}
            <span>{clock(stop.at)}</span>
          </h3>
          <p>{stop.note}</p>
        </div>
      </div>

      <div className={s.profile}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className={s.ground} d={`M0 ${H}L${way}L${W} ${H}Z`} />
          <path className={s.rail} d={`M${way}`} vectorEffect="non-scaling-stroke" />
        </svg>
        <svg viewBox={`0 0 ${W} ${H}`} className={s.engine} aria-hidden="true">
          <g ref={dot} transform={`translate(${x(187)} ${y(187)})`}>
            <circle r="13" />
          </g>
        </svg>
        <ol className={s.stops}>
          {stops.map((p) => (
            <li
              key={p.id}
              style={
                {
                  "--x": `${(p.km / end.km) * 100}%`,
                  "--h": `${(height(p.km) + 10) / H}`,
                } as CSSProperties
              }
            >
              <button type="button" aria-pressed={p.id === seen} onClick={() => setSeen(p.id)}>
                <b>{clock(p.at)}</b>
                <span>{p.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <fieldset className={s.board}>
        <legend>Get on in</legend>
        {stops
          .filter((p) => p.board)
          .map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="from"
                checked={trip.from === p.id}
                onChange={() => {
                  trip.set({ from: p.id });
                  setSeen(p.id);
                }}
              />
              <span>{p.name}</span>
            </label>
          ))}
        <output>
          {lasting(end.at - from.at)} on board, {end.km - from.km} km
        </output>
      </fieldset>
    </section>
  );
}
