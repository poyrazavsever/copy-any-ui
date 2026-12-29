"use client";

import { useState } from "react";
import { PlanPicker, useMonth } from "./month";
import { money, plans, yearMonths } from "./plans";
import s from "./pricing-invoices.module.css";

/** What comes back when a paid year is cut short. */
export function Refund() {
  const { name, price } = plans[Math.max(1, useMonth().view)];
  const [used, setUsed] = useState(4);
  const paid = price * yearMonths;
  const cost = Math.min(paid, price * used);
  const months = `${used} ${used === 1 ? "month" : "months"}`;
  return (
    <div className={s.refund}>
      <h3>Leaving in the middle of a paid year</h3>
      <p>We charge the months you used at the monthly price and send back the rest.</p>
      <PlanPicker from={1} />
      <label className={s.used}>
        <span>I leave after {months}</span>
        <input
          type="range"
          min={1}
          max={11}
          value={used}
          aria-valuetext={months}
          onChange={(e) => setUsed(Number(e.target.value))}
        />
      </label>
      <p className={s.back} role="status">
        <b>{money(paid - cost)} back</b>
        <span>
          {name}: {money(paid)} paid, {money(cost)} used
        </span>
      </p>
    </div>
  );
}
