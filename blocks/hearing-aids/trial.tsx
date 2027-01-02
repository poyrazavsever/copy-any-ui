"use client";

import { type CSSProperties, useState } from "react";
import { TRIAL } from "./data";
import s from "./hearing-aids.module.css";

const DAYS = Array.from({ length: 60 }, (_, i) => i + 1);

export function Trial() {
  const [open, setOpen] = useState(0);
  const part = TRIAL[open];
  return (
    <section className={s.trial} id="trial" aria-labelledby="trial-title">
      <h2 id="trial-title">Live with them for 60 days</h2>
      <div className={s.days} aria-hidden="true">
        {DAYS.map((d) => (
          <i
            key={d}
            data-state={d < part.from ? "past" : d <= part.to ? "now" : "next"}
            style={{ "--wait": `${Math.max(0, d - part.from) * 14}ms` } as CSSProperties}
          />
        ))}
      </div>
      <fieldset className={s.parts}>
        <legend className={s.hidden}>Part of the trial</legend>
        {TRIAL.map((p, i) => (
          <label key={p.from}>
            <input type="radio" name="trial" checked={i === open} onChange={() => setOpen(i)} />
            <span>
              <b>{p.name}</b>
              <small>
                Days {p.from} to {p.to}
              </small>
            </span>
          </label>
        ))}
      </fieldset>
      <p className={s.partText} aria-live="polite">
        {part.text}
      </p>
    </section>
  );
}
