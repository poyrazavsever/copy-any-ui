"use client";

import { useState } from "react";
import s from "./laundrette.module.css";

/** Machines usually in use, out of ten, for each hour from 7:00 to 21:00. -1 is closed. */
const WEEK = [
  { day: "Monday", use: [3, 5, 6, 5, 4, 5, 4, 2, 4, 5, 7, 9, 9, 7, 4] },
  { day: "Tuesday", use: [2, 4, 4, 3, 1, 5, 5, 6, 4, 5, 6, 8, 8, 6, 3] },
  { day: "Wednesday", use: [2, 3, 4, 3, 2, 4, 3, 1, 3, 4, 6, 8, 7, 5, 3] },
  { day: "Thursday", use: [3, 4, 4, 4, 3, 4, 4, 2, 3, 5, 7, 8, 8, 6, 4] },
  { day: "Friday", use: [4, 5, 5, 4, 4, 5, 5, 4, 5, 6, 6, 5, 4, 3, 1] },
  { day: "Saturday", use: [4, 7, 9, 10, 10, 9, 8, 8, 7, 6, 5, 4, 3, 3, 2] },
  { day: "Sunday", use: [-1, 5, 8, 10, 10, 10, 9, 9, 8, 8, 7, 5, 4, -1, -1] },
];
const DOORS = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

export function Quiet() {
  const [at, setAt] = useState(1);
  const { day, use } = WEEK[at];
  const hours = use.map((n, i) => ({ n, hour: i + 7 }));
  const best = hours.filter((h) => h.n >= 0).reduce((a, b) => (b.n < a.n ? b : a));
  const spoken = hours.map((h) => `${h.hour}:00 ${h.n < 0 ? "closed" : 10 - h.n}`).join(", ");
  return (
    <section className={s.quiet} id="quiet" aria-labelledby="quiet-title">
      <div className={s.quietHead}>
        <h2 id="quiet-title">Come when it is quiet</h2>
        <p aria-live="polite">
          On {day} that is <b>{best.hour}:00</b>, with {10 - best.n} of ten doors usually free.
        </p>
      </div>
      <fieldset className={s.days}>
        <legend className={s.hidden}>Day of the week</legend>
        {WEEK.map((d, i) => (
          <label key={d.day}>
            <input type="radio" name="day" checked={i === at} onChange={() => setAt(i)} />
            <span>
              {d.day.slice(0, 3)}
              <i>{d.day.slice(3)}</i>
            </span>
          </label>
        ))}
      </fieldset>
      <div className={s.chart} role="img" aria-label={`Doors usually free on ${day}: ${spoken}`}>
        {hours.map((h) => (
          <div key={h.hour} className={s.hour} data-best={h.hour === best.hour} data-shut={h.n < 0}>
            {DOORS.map((n) => (
              <span key={n} data-on={n <= h.n} />
            ))}
            <b>{h.hour}</b>
          </div>
        ))}
      </div>
      <p className={s.key}>
        <span data-on="true" /> in use <span /> free
      </p>
    </section>
  );
}
