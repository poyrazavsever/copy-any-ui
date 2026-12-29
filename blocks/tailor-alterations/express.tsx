"use client";

import { type CSSProperties, useState } from "react";
import { clock, EXPRESS, EXPRESS_FEE } from "./data";
import s from "./tailor-alterations.module.css";

/** Every half hour from 9:00 to 17:00, in minutes after midnight. */
const TIMES = Array.from({ length: 17 }, (_, i) => 540 + i * 30);

export function Express() {
  const [at, setAt] = useState(720);
  return (
    <section className={s.express} id="express" aria-labelledby="express-title">
      <header>
        <h2 id="express-title">Done within the hour</h2>
        <p>
          One piece at a time, while you wait. The normal price plus £{EXPRESS_FEE}, and nothing
          extra for a button.
        </p>
        <label className={s.arrive}>
          I walk in at
          <select value={at} onChange={(event) => setAt(Number(event.target.value))}>
            {TIMES.map((time) => (
              <option key={time} value={time}>
                {clock(time)}
              </option>
            ))}
          </select>
        </label>
      </header>
      <ul className={s.threads}>
        {EXPRESS.map((job) => (
          <li key={job.name}>
            <span>{job.name}</span>
            <b>£{job.price}</b>
            <span className={s.run} style={{ "--share": job.minutes / 60 } as CSSProperties}>
              <i aria-hidden="true" />
              <span>
                {job.minutes} min, out at {clock(at + job.minutes)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p>The last express piece is taken at 17:00, on Saturday at 15:00.</p>
    </section>
  );
}
