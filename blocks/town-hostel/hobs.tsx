"use client";

import { type CSSProperties, useState } from "react";
import { FIRST_HOUR, HOBS, HOBS_IN_USE } from "./hostel";
import s from "./town-hostel.module.css";

const RINGS = [
  [0, 0],
  [1, 0],
  [2, 0],
  [0, 1],
  [1, 1],
  [2, 1],
];
/* The order in which people seem to take them. */
const ORDER = [4, 0, 2, 3, 5, 1];

function advice(free: number, hour: number) {
  if (hour === 19) return "House dinner is on all six. Sit down and let somebody else do it.";
  if (free === HOBS) return "Nobody in there. The good pan is yours.";
  if (free >= 4) return "Plenty of room. Cook something slow.";
  if (free >= 2) return "Busy but friendly. You may have to share a sink.";
  return "One hob left. Be quick or make a salad.";
}

/** Slide through the day and see how many hobs are taken. */
export function Hobs() {
  const [hour, setHour] = useState(17);
  const used = HOBS_IN_USE[hour - FIRST_HOUR];
  const free = HOBS - used;
  const clock = `${hour}:00`;
  const last = FIRST_HOUR + HOBS_IN_USE.length - 1;

  return (
    <section className={s.hobs} id="kitchen" aria-labelledby="hobs-title">
      <div className={s.stove} aria-hidden="true">
        <svg viewBox="0 0 660 450">
          <title>Six hobs</title>
          {RINGS.map(([column, row], index) => {
            const on = ORDER.indexOf(index) < used;
            return (
              <g
                key={`${column}${row}`}
                transform={`translate(${120 + column * 210} ${120 + row * 210})`}
                data-on={on || undefined}
              >
                <circle r="92" className={s.glass} />
                <circle r="76" className={s.coil} />
                <circle r="54" className={s.coil} />
                <circle r="32" className={s.coil} />
              </g>
            );
          })}
        </svg>
      </div>
      <div className={s.hobText}>
        <h2 id="hobs-title">When is there a free hob?</h2>
        <output className={s.hobCount} htmlFor="hob-hour">
          {free === 0 ? "None" : `${free} of ${HOBS}`} free at {clock}
        </output>
        <p>{advice(free, hour)}</p>
        <label htmlFor="hob-hour">Time of day</label>
        <input
          id="hob-hour"
          type="range"
          min={FIRST_HOUR}
          max={last}
          value={hour}
          aria-valuetext={`${clock}, ${free} hobs free`}
          style={{ "--at": (hour - FIRST_HOUR) / (last - FIRST_HOUR) } as CSSProperties}
          onChange={(event) => setHour(Number(event.target.value))}
        />
        <p className={s.ends} aria-hidden="true">
          <span>{FIRST_HOUR}:00</span>
          <span>{last}:00</span>
        </p>
        <p className={s.small}>
          A usual day, counted by us. The kitchen closes from 23:00 to 7:00. Label your food with
          your bed number and it will still be there tomorrow.
        </p>
      </div>
    </section>
  );
}
