"use client";

import { type CSSProperties, useState } from "react";
import { wholePounds } from "./data";
import s from "./saas-pos.module.css";

const FEE = 29;

export function Price() {
  const [sales, setSales] = useState(18000);
  const [cut, setCut] = useState(1.5);
  const [tills, setTills] = useState(1);
  const ours = FEE * tills;
  const theirs = Math.round((sales * cut) / 100);
  const most = Math.max(ours, theirs);
  const year = (theirs - ours) * 12;
  const even = Math.ceil((ours / cut) * 100);
  const size = (n: number) => ({ "--size": n / most }) as CSSProperties;

  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <div className={s.priceHead}>
        <h2 id="price-title">
          <span>£{FEE}</span> a month for each till. No cut of your sales.
        </h2>
        <p>
          Plus VAT. Every feature on this page, every person on your team, stop at the end of any
          month. Your card provider charges its own fee, with us or with anyone.
        </p>
      </div>

      <div className={s.sum2}>
        <div className={s.knobs}>
          <label>
            <span>
              Your sales in a month <b>{wholePounds(sales)}</b>
            </span>
            <input
              type="range"
              min={1000}
              max={40000}
              step={500}
              value={sales}
              onChange={(e) => setSales(+e.target.value)}
              aria-valuetext={wholePounds(sales)}
            />
          </label>
          <label>
            <span>
              The cut in your contract now <b>{cut.toFixed(1)}%</b>
            </span>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.1}
              value={cut}
              onChange={(e) => setCut(+e.target.value)}
              aria-valuetext={`${cut.toFixed(1)} percent`}
            />
          </label>
          <fieldset>
            <legend>Tills</legend>
            {[1, 2, 3, 4].map((n) => (
              <button key={n} type="button" aria-pressed={tills === n} onClick={() => setTills(n)}>
                {n}
              </button>
            ))}
          </fieldset>
        </div>

        <div className={s.bars}>
          <div>
            <p>
              A till that takes {cut.toFixed(1)}% <b>{wholePounds(theirs)}</b>
            </p>
            <i style={size(theirs)} />
          </div>
          <div data-ours="">
            <p>
              Clatter, {tills} {tills > 1 ? "tills" : "till"} <b>{wholePounds(ours)}</b>
            </p>
            <i style={size(ours)} />
          </div>
          <p className={s.outcome} aria-live="polite">
            {year > 0 && `You keep ${wholePounds(year)} more in a year.`}
            {year === 0 && "It comes to the same."}
            {year < 0 &&
              `Stay where you are. We would cost you ${wholePounds(-year)} more in a year.`}
          </p>
          <p>
            At {cut.toFixed(1)}%, the flat price wins from {wholePounds(even)} of sales a month.
          </p>
        </div>
      </div>
    </section>
  );
}
