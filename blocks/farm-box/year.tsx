"use client";

import { type CSSProperties, useState } from "react";
import { MONTHS, VEG } from "./data";
import s from "./farm-box.module.css";
import { Heap } from "./heap";

/** Twelve months: what stands on the field comes up, what is stored is only named. */
export function Year() {
  const [month, setMonth] = useState(9);
  const now = MONTHS[month - 1];
  const fresh = VEG.filter((v) => v.fresh.includes(month));
  const stored = VEG.filter((v) => v.stored.includes(month));
  return (
    <section className={s.year} id="year" aria-labelledby="year-title">
      <div className={s.yearHead}>
        <h2 id="year-title">{now.name}</h2>
        <p aria-live="polite">{now.text}</p>
      </div>
      <ul
        className={s.field}
        key={month}
        style={{ "--many": Math.max(5, fresh.length) } as CSSProperties}
      >
        {fresh.map((v, i) => (
          <li key={v.id} style={{ "--i": i } as CSSProperties}>
            <Heap id={v.id} single />
            <span>{v.name}</span>
          </li>
        ))}
      </ul>
      <div className={s.soil}>
        <p>
          {stored.length
            ? `From the barn: ${stored.map((v) => v.name.toLowerCase()).join(", ")}.`
            : "Nothing from the barn. Everything in the box was picked that week."}
        </p>
        <fieldset className={s.months}>
          <legend className={s.hide}>Month</legend>
          {MONTHS.map((m) => (
            <label key={m.id}>
              <input
                type="radio"
                name="month"
                aria-label={m.name}
                checked={m.id === month}
                onChange={() => setMonth(m.id)}
              />
              <span aria-hidden="true">{m.name.slice(0, 3)}</span>
            </label>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
