"use client";

import { useState } from "react";
import s from "./saas-delivery-route.module.css";

const FIRST = 24;
const FURTHER = 16;
const VANS = [1, 2, 3, 4, 5, 6];

export function Price() {
  const [vans, setVans] = useState(1);
  const total = FIRST + FURTHER * (vans - 1);
  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <h2 id="price-title">You pay by the van</h2>
      <fieldset className={s.vans}>
        <legend>How many vans do you run?</legend>
        {VANS.map((n) => (
          <label key={n} data-on={n <= vans || undefined}>
            <input
              type="radio"
              name="vans"
              className={s.srOnly}
              checked={vans === n}
              onChange={() => setVans(n)}
              aria-label={n === 1 ? "1 van" : `${n} vans`}
            />
            <svg viewBox="0 0 220 116" aria-hidden="true">
              <use href="#homeby-van" />
              <text x="78" y="64" textAnchor="middle">
                £{n === 1 ? FIRST : FURTHER}
              </text>
            </svg>
          </label>
        ))}
      </fieldset>
      <div className={s.bill}>
        <p aria-live="polite">
          <b>£{total}</b> a month for {vans === 1 ? "one van" : `${vans} vans`}
        </p>
        <p>
          £{FIRST} for the first, £{FURTHER} for each one after, VAT included. Any number of stops,
          drivers and rounds. Texts to customers are 4p each. The first 14 days are free, without a
          card.
        </p>
      </div>
    </section>
  );
}
