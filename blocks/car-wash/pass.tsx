"use client";

import { type CSSProperties, useState } from "react";
import s from "./car-wash.module.css";
import { paysOffAt, programmeOf, sizeOf } from "./wash";
import { useWash } from "./wash-context";

const WASHES = [1, 2, 3, 4, 5, 6, 7, 8];

export function Pass() {
  const { programme, size } = useWash();
  const [washes, setWashes] = useState(4);
  const { price: prices, name } = programmeOf(programme);
  const { pass, car } = sizeOf(size);
  const price = prices[size];
  const pays = paysOffAt(programme, size);
  const top = Math.max(price * WASHES.length, pass * 1.3);
  const gap = washes * price - pass;

  let verdict = "Both cost the same.";
  if (gap > 0) verdict = `The pass keeps £${gap} in your pocket.`;
  if (gap < 0) verdict = `Skip the pass, it would cost you £${-gap} more.`;

  return (
    <section className={s.pass} id="pass" aria-labelledby="pass-title">
      <div className={s.passText}>
        <h2 id="pass-title">
          The monthly pass pays off after {pays} {pays === 1 ? "wash" : "washes"}
        </h2>
        <p>
          £{pass} a month for a {car.toLowerCase()}. Any programme, once a day, one number plate.
          Stop whenever you like.
        </p>
        <p className={s.sum}>
          {pays} × {name.toLowerCase()} at £{price} = £{pays * price}, the pass is £{pass}
        </p>
      </div>

      <div className={s.chart} style={{ "--line": pass / top } as CSSProperties}>
        <fieldset className={s.columns}>
          <legend className={s.hidden}>How many times a month do you wash?</legend>
          {WASHES.map((n) => (
            <label key={n} data-over={n * price >= pass}>
              <input
                type="radio"
                name="washes"
                checked={washes === n}
                onChange={() => setWashes(n)}
                aria-label={`${n} a month, £${n * price}`}
              />
              <span className={s.column} style={{ "--h": (n * price) / top } as CSSProperties}>
                <i>£{n * price}</i>
              </span>
              <span className={s.count}>{n}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.passLine}>
          <span>Pass £{pass}</span>
        </p>
        <p className={s.verdict} aria-live="polite">
          <b>
            {washes} {washes === 1 ? "wash" : "washes"} a month: £{washes * price}.
          </b>{" "}
          {verdict}
        </p>
      </div>
    </section>
  );
}
