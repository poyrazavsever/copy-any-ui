"use client";

import { Undo2 } from "lucide-react";
import { useState } from "react";
import { add, PLACES, pounds, ROADS, way } from "./data";
import s from "./saas-expenses.module.css";

const LONGEST = 5;
const nameOf = (id: string) => PLACES.find((p) => p.id === id)?.name ?? "";
const miles = (tenths: number) => (tenths / 10).toFixed(1);

export function Mileage() {
  const [stops, setStops] = useState(["O", "B"]);
  const [back, setBack] = useState(true);
  const [rate, setRate] = useState(45);

  const full = back && stops.length > 1 ? [...stops, stops[0] as string] : stops;
  const legs = full.slice(1).map((to, i) => {
    const from = full[i] as string;
    return { id: `${i}${from}${to}`, from, to, ...way(from, to) };
  });
  const distance = add(legs.map((l) => l.tenths));
  const used = new Set(legs.flatMap((l) => l.roads));
  const last = stops[stops.length - 1];

  return (
    <section className={s.mileage} id="mileage" aria-labelledby="mileage-title">
      <div className={s.map}>
        <svg viewBox="0 0 800 500" aria-hidden="true">
          {ROADS.map((r) => (
            <path key={r.a + r.b} d={r.d} className={s.road} />
          ))}
          {ROADS.map((r) => (
            <path
              key={`${r.a}${r.b}-on`}
              d={r.d}
              pathLength={1}
              className={s.route}
              data-on={used.has(r) || undefined}
            />
          ))}
        </svg>
        {PLACES.map((p) => {
          const at = stops.indexOf(p.id);
          return (
            <button
              key={p.id}
              type="button"
              className={s.place}
              style={{ left: `${p.x / 8}%`, top: `${p.y / 5}%` }}
              data-on={at >= 0 || undefined}
              aria-label={`Drive to ${p.name}`}
              disabled={p.id === last || stops.length >= LONGEST}
              onClick={() => setStops([...stops, p.id])}
            >
              <i>{at >= 0 ? at + 1 : ""}</i>
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>

      <div className={s.trip}>
        <h2 id="mileage-title">Tap where you drove</h2>
        <p>Crumple takes the shortest road between the stops and pays the rate you set.</p>
        <ol className={s.legs}>
          {legs.map((l) => (
            <li key={l.id}>
              <span>
                {nameOf(l.from)} to {nameOf(l.to)}
              </span>
              <span>{miles(l.tenths)} mi</span>
            </li>
          ))}
          {!legs.length && <li>Starting in {nameOf(stops[0] as string)}. Tap the next place.</li>}
        </ol>
        <div className={s.tripTools}>
          <label className={s.switch}>
            <input type="checkbox" checked={back} onChange={(e) => setBack(e.target.checked)} />
            <i aria-hidden="true" />
            <span>And back again</span>
          </label>
          <button
            type="button"
            className={s.text}
            disabled={stops.length < 2}
            onClick={() => setStops(stops.slice(0, -1))}
          >
            <Undo2 size={18} aria-hidden="true" /> Last stop off
          </button>
        </div>
        <label className={s.rate}>
          <span>Your rate per mile</span>
          <b>{rate}p</b>
          <input
            type="range"
            min={20}
            max={70}
            value={rate}
            aria-valuetext={`${rate} pence a mile`}
            onChange={(e) => setRate(Number(e.target.value))}
          />
        </label>
        <p className={s.tripSum} aria-live="polite">
          <span>{miles(distance)} miles</span>
          <b>{pounds(Math.round((distance * rate) / 10))}</b>
        </p>
      </div>
    </section>
  );
}
