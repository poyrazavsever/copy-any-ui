"use client";

import { Check } from "lucide-react";
import s from "./car-wash.module.css";
import { EXTRAS } from "./wash";
import { useWash } from "./wash-context";

export function Extras() {
  const { extras, toggleExtra, order, total, minutes } = useWash();
  return (
    <section className={s.extras} id="inside" aria-labelledby="extras-title">
      <div>
        <h2 id="extras-title">And the inside?</h2>
        <fieldset className={s.extraList}>
          <legend className={s.hidden}>Interior extras</legend>
          {EXTRAS.map((e) => (
            <label key={e.id}>
              <input
                type="checkbox"
                checked={extras.includes(e.id)}
                onChange={() => toggleExtra(e.id)}
              />
              <span className={s.tick} aria-hidden="true">
                <Check size={20} strokeWidth={3.5} />
              </span>
              <span className={s.extraName}>
                <b>{e.name}</b>
                <span>{e.note}</span>
              </span>
              <span className={s.extraTime}>{e.minutes} min</span>
              <strong>£{e.price}</strong>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={s.order} aria-live="polite">
        <p>Just say this at the gate:</p>
        <p className={s.quote}>“{order}”</p>
        <p className={s.total}>
          <strong>£{total}</strong>
          <span>about {minutes} minutes</span>
        </p>
      </div>
    </section>
  );
}
