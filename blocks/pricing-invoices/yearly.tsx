"use client";

import { PlanPicker, useMonth } from "./month";
import { money, plans, yearMonths } from "./plans";
import s from "./pricing-invoices.module.css";

const months = Array.from({ length: 12 }, (_, i) => i + 1);

export function Yearly() {
  const { name, price } = plans[Math.max(1, useMonth().view)];
  return (
    <section className={s.yearly} aria-labelledby="yearly-title">
      <div className={s.yearlyHead}>
        <h2 id="yearly-title">Pay for ten months, use twelve</h2>
        <PlanPicker from={1} />
      </div>
      <ol className={s.months} aria-label={`What each month of a year on ${name} costs`}>
        {months.map((m) => (
          <li key={m} data-free={m > yearMonths}>
            <b>{money(m > yearMonths ? 0 : price)}</b>
            <span>
              <span className={s.srOnly}>Month </span>
              {m}
            </span>
          </li>
        ))}
      </ol>
      <dl className={s.sums}>
        <div>
          <dt>{name}, month by month</dt>
          <dd>{money(price * 12)}</dd>
        </div>
        <div>
          <dt>{name}, paid for the year</dt>
          <dd>{money(price * yearMonths)}</dd>
        </div>
        <div className={s.kept}>
          <dt>Stays in your account</dt>
          <dd>{money(price * (12 - yearMonths))}</dd>
        </div>
      </dl>
    </section>
  );
}
