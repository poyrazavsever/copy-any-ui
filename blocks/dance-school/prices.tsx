"use client";

import { useState } from "react";
import s from "./dance-school.module.css";
import { costs, PRICE } from "./data";

const money = (n: number) => (Number.isInteger(n) ? `£${n}` : `£${n.toFixed(2)}`);

export function Prices() {
  const [hours, setHours] = useState(4);
  const all = costs(hours);
  const rows = [
    { id: "single", name: "Hour by hour", rule: `£${PRICE.single} at the door` },
    { id: "card", name: "Ten-hour card", rule: `£${PRICE.card}, good for a year` },
    { id: "month", name: "Open month", rule: `£${PRICE.month}, every class you like` },
  ] as const;
  const most = 12 * PRICE.single;

  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title">
        <span className={s.big}>{hours}</span> {hours === 1 ? "hour" : "hours"}
        <br />a month
      </h2>
      <label className={s.slide}>
        <span>How often would you come?</span>
        <input
          type="range"
          min={1}
          max={12}
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
        />
      </label>
      <ul>
        {rows.map((r) => (
          <li key={r.id} data-best={all.best === r.id}>
            <span className={s.bar} style={{ transform: `scaleX(${all[r.id] / most})` }} />
            <span className={s.way}>
              <b>{r.name}</b>
              {r.rule}
            </span>
            <span className={s.sum}>
              {money(all[r.id])}
              {all.best === r.id && <i>least to pay</i>}
            </span>
          </li>
        ))}
      </ul>
      <p className={s.small}>
        Children and grown-ups pay the same. The card is counted here as £9.50 for each hour you
        use.
      </p>
    </section>
  );
}
