"use client";

import { useEffect, useRef, useState } from "react";
import s from "./campsite.module.css";

interface Stop {
  /** Minutes since the start. */
  at: number;
  name: string;
  how?: string;
}

interface Way {
  id: string;
  label: string;
  minutes: number;
  note: string;
  stops: Stop[];
  /** Height of the land in metres at thirteen even steps. */
  land: number[];
}

const ways: Way[] = [
  {
    id: "train",
    label: "Train and bus",
    minutes: 44,
    note: "Bus 31 waits for the train, every hour until 19:10.",
    stops: [
      { at: 0, name: "Garsby station" },
      { at: 5, name: "Market Place", how: "Walk, 5 min" },
      { at: 29, name: "Water End", how: "Bus 31, 24 min" },
      { at: 44, name: "The gate", how: "Lake path, 15 min" },
    ],
    land: [96, 98, 100, 108, 150, 152, 94, 74, 72, 76, 80, 80, 78],
  },
  {
    id: "bike",
    label: "Bicycle",
    minutes: 56,
    note: "14 km from the station. One real hill, and you get it back.",
    stops: [
      { at: 0, name: "Garsby station" },
      { at: 26, name: "Hare Moor", how: "Uphill, 26 min" },
      { at: 38, name: "Water End", how: "Downhill, 12 min" },
      { at: 56, name: "The gate", how: "Shore road, 18 min" },
    ],
    land: [96, 110, 168, 236, 244, 176, 104, 76, 72, 76, 80, 80, 78],
  },
  {
    id: "car",
    label: "Car",
    minutes: 28,
    note: "Cars stay at the gate. A trolley takes your things across the grass.",
    stops: [
      { at: 0, name: "Main road, exit for Garsby" },
      { at: 14, name: "Stone bridge", how: "Garsby road, 14 min" },
      { at: 25, name: "Car park", how: "Lane, 11 min" },
      { at: 28, name: "The gate", how: "With a trolley, 3 min" },
    ],
    land: [70, 88, 92, 62, 74, 112, 106, 88, 84, 82, 80, 80, 78],
  },
];

const W = 1200;
const FLOOR = 320;

/** Height of the line at a share of the way: a smooth curve through the thirteen heights. */
function heightAt(land: number[], share: number) {
  const at = share * (land.length - 1);
  const i = Math.min(land.length - 2, Math.floor(at));
  const t = at - i;
  const [a, b, c, d] = [
    land[Math.max(0, i - 1)],
    land[i],
    land[i + 1],
    land[Math.min(land.length - 1, i + 2)],
  ];
  const metres =
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  return FLOOR - 10 - metres * 1.05;
}

function profile(land: number[]) {
  const points: string[] = [];
  for (let i = 0; i <= 96; i++) {
    points.push(`${((W * i) / 96).toFixed(1)} ${heightAt(land, i / 96).toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}

/** The stops sit above their names: four even columns between the page margins. */
const shareOf = (index: number) => 0.061 + index * 0.2265;

export function Road() {
  const [way, setWay] = useState(ways[0]);
  const [land, setLand] = useState(ways[0].land);
  const shown = useRef(land);

  useEffect(() => {
    const start = shown.current;
    if (start === way.land) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = way.land;
      setLand(way.land);
      return;
    }
    let frame = 0;
    const from = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - from) / 700);
      const ease = 1 - (1 - t) ** 4;
      const next = t < 1 ? start.map((n, i) => n + (way.land[i] - n) * ease) : way.land;
      shown.current = next;
      setLand(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [way]);

  const line = profile(land);
  return (
    <section className={s.road} id="getting-here" aria-labelledby="road-title">
      <div className={s.roadHead}>
        <h2 id="road-title">
          {way.minutes} minutes from {way.id === "car" ? "the main road" : "the station"}
        </h2>
        <fieldset className={s.seasons}>
          <legend className={s.hidden}>Way to travel</legend>
          {ways.map((item) => (
            <label key={item.id}>
              <input type="radio" name="way" checked={way === item} onChange={() => setWay(item)} />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={s.journey}>
        <svg viewBox={`0 0 ${W} ${FLOOR}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={`${line}V${FLOOR}H0Z`} className={s.landFill} />
          <path d={line} className={s.landLine} />
        </svg>
        <svg
          viewBox="-90 -80 180 116"
          className={s.roadTent}
          style={{ top: `${(heightAt(land, 0.965) / FLOOR) * 100}%` }}
          aria-hidden="true"
        >
          <use href="#camp-ridge-lit" />
        </svg>
        {way.stops.map((stop, index) => {
          const share = shareOf(index);
          return (
            <i
              key={stop.name}
              style={{ left: `${share * 100}%`, top: `${(heightAt(land, share) / FLOOR) * 100}%` }}
            />
          );
        })}
      </div>
      <ol className={s.stops}>
        {way.stops.map((stop) => (
          <li key={stop.name}>
            <b>{stop.name}</b>
            <span>{stop.how ?? "Start here"}</span>
          </li>
        ))}
      </ol>
      <p className={s.roadNote}>{way.note}</p>
    </section>
  );
}
