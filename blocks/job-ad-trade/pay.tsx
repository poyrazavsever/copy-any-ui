"use client";

import { useState } from "react";
import s from "./job-ad-trade.module.css";
import { month, pay, pounds } from "./terms";

const SHIFTS = [3, 4, 5];
const SATURDAYS = [
  { value: 1, label: "Every one" },
  { value: 0.5, label: "Every other" },
];

export function Pay() {
  const [shifts, setShifts] = useState(5);
  const [saturdays, setSaturdays] = useState(1);
  const sum = month(shifts, saturdays);
  const holiday = Math.round(shifts * pay.holidayWeeks * 10) / 10;

  return (
    <div className={s.pay}>
      <div className={s.ask}>
        <h3 className={s.title}>What you earn</h3>
        <fieldset>
          <legend>Shifts a week</legend>
          <div className={s.choice}>
            {SHIFTS.map((n) => (
              <label key={n}>
                <input
                  checked={shifts === n}
                  name="job-ad-shifts"
                  onChange={() => setShifts(n)}
                  type="radio"
                />
                <span>{n}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Saturdays</legend>
          <div className={s.choice}>
            {SATURDAYS.map((option) => (
              <label key={option.value}>
                <input
                  checked={saturdays === option.value}
                  name="job-ad-saturdays"
                  onChange={() => setSaturdays(option.value)}
                  type="radio"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className={s.sum}>
        <p aria-live="polite" className={s.total}>
          <strong>{pounds(sum.total)}</strong> <span>an average month, before tax</span>
        </p>
        <dl>
          <div>
            <dt>
              Every hour, {pounds(pay.hourly)} <span>8 hours a shift, breakfast included</span>
            </dt>
            <dd>{pounds(sum.basic)}</dd>
          </div>
          <div>
            <dt>
              Before 6:00, {pounds(pay.early)} more an hour <span>3 hours a shift</span>
            </dt>
            <dd>{pounds(sum.early)}</dd>
          </div>
          <div>
            <dt>
              Each Saturday, {pounds(pay.saturday)} more <span>It is our busiest day</span>
            </dt>
            <dd>{pounds(sum.saturday)}</dd>
          </div>
          <div>
            <dt>Paid holiday</dt>
            <dd>{holiday} days a year</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
