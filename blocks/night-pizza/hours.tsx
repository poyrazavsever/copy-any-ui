"use client";

import { type CSSProperties, useState } from "react";
import { clock, NIGHT } from "./menu";
import s from "./night-pizza.module.css";

const SPAN = NIGHT.clean - NIGHT.open;
const share = (hour: number) => `${((hour - NIGHT.open) / SPAN) * 100}%`;

const ROWS = [
  { key: "kitchen", name: "Kitchen", from: NIGHT.open, to: NIGHT.kitchen },
  { key: "slices", name: "Slices", from: NIGHT.open, to: NIGHT.last },
  { key: "clean", name: "Cleaning", from: NIGHT.last, to: NIGHT.clean },
];

function answer(hour: number) {
  if (hour < NIGHT.kitchen) return "Everything is on: slices, whole pies and office trays.";
  if (hour < NIGHT.last)
    return "The oven is off. Slices are still warm on the counter, whatever is left.";
  if (hour === NIGHT.last) return "Last slice. Run.";
  return "We are mopping. The lights are on but the door is locked.";
}

export function Hours() {
  const [hour, setHour] = useState(23.5);

  return (
    <section className={s.hours} id="hours" aria-labelledby="hours-title">
      <h2 id="hours-title">Every night, five to two</h2>
      <div className={s.when}>
        <p className={s.time}>{clock(hour)}</p>
        <p aria-live="polite">{answer(hour)}</p>
      </div>
      <div className={s.chart} style={{ "--at": share(hour) } as CSSProperties}>
        <ul>
          {ROWS.map((r) => (
            <li key={r.key} data-row={r.key}>
              <p>
                <b>{r.name}</b> {clock(r.from)} to {clock(r.to)}
              </p>
              <span style={{ left: share(r.from), right: `calc(100% - ${share(r.to)})` }} />
            </li>
          ))}
        </ul>
        <input
          type="range"
          className={s.range}
          min={NIGHT.open}
          max={NIGHT.clean}
          step={0.25}
          value={hour}
          onChange={(e) => setHour(Number(e.target.value))}
          aria-label="When are you coming?"
          aria-valuetext={clock(hour)}
        />
        <div className={s.ticks} aria-hidden="true">
          {[17, 19, 21, 23, 25, 27].map((h) => (
            <span key={h} style={{ left: share(h) }}>
              {clock(h)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
