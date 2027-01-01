"use client";

import { type CSSProperties, useState } from "react";
import { useChoice } from "./choice";
import { pounds, refund, table } from "./passes";
import s from "./pricing-gym.module.css";

export function Leaving() {
  const { rate } = useChoice();
  const [months, setMonths] = useState(5);
  const sum = refund(rate, months);

  return (
    <section className={s.leaving} id="leaving" aria-labelledby="leaving-title">
      <div className={s.pause}>
        <h2 id="leaving-title">Pause it or stop it</h2>
        <h3>Freeze</h3>
        <p>
          Monthly and yearly passes can rest for one to three months in any year. It is free, and a
          yearly pass ends that much later. Tell us before the day it should start.
        </p>
        <h3>Cancel</h3>
        <p>
          One email or a word at the desk. A monthly pass runs to the end of the month you have paid
          for. Unused visits in a book are paid back within its first 30 days.
        </p>
      </div>
      <div className={s.refund}>
        <h3 id="refund-title">Leaving a yearly pass early</h3>
        <label>
          <span>
            I stop after <b>{months === 1 ? "1 month" : `${months} months`}</b>
          </span>
          <input
            type="range"
            min={1}
            max={11}
            value={months}
            style={{ "--at": (months - 1) / 10 } as CSSProperties}
            onChange={(e) => setMonths(Number(e.target.value))}
          />
        </label>
        <dl>
          <div>
            <dt>You paid</dt>
            <dd>{pounds(sum.paid)}</dd>
          </div>
          <div>
            <dt>
              {months} × {pounds(table[rate].month)}, the monthly price
            </dt>
            <dd>−{pounds(sum.used)}</dd>
          </div>
          <div>
            <dt>You get back</dt>
            <dd>{pounds(sum.back)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
