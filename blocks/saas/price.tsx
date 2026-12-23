"use client";

import { type CSSProperties, useState } from "react";
import s from "./saas.module.css";

const FREE = 30;
const EACH = 0.35;
const MAX = 400;

/** Price by head count. The sun swells with the club, and the sum is written out underneath. */
export function Price() {
  const [n, setN] = useState(120);
  const paid = Math.max(0, n - FREE);
  const sum = paid * EACH;
  const show = sum === 0 ? "£0" : `£${sum.toFixed(2)}`;

  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <div className={s.disc} style={{ "--size": 0.62 + (n / MAX) * 0.38 } as CSSProperties}>
        <p aria-live="polite">
          <b>{show}</b>a month
        </p>
      </div>
      <div>
        <h2 id="price-title">You pay by the head, and the first thirty are free</h2>
        <label className={s.heads}>
          <span>
            <b>{n}</b> members
          </span>
          <input
            type="range"
            min={10}
            max={MAX}
            step={5}
            value={n}
            style={{ "--v": `${((n - 10) / (MAX - 10)) * 100}%` } as CSSProperties}
            onChange={(e) => setN(Number(e.target.value))}
          />
        </label>
        <p className={s.sum}>
          {paid === 0
            ? "Under thirty members there is nothing to pay."
            : `${paid} members at 35p each. The other thirty are on us.`}
        </p>
        <p>
          Everything is included: the list, the invoices, the mail and as many doors as you have.
          Card payments cost 1.4% plus 20p, which goes to the bank and not to us.
        </p>
      </div>
    </section>
  );
}
