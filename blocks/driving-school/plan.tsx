"use client";

import { useChoice } from "./context";
import s from "./driving-school.module.css";
import { BEFORE, euro, FIXED, monthsText, PER_WEEK, PRICE, planFor } from "./school";

const MOST = Math.max(...BEFORE.map((b) => b.lessons[1]));
const MARKS = Array.from({ length: MOST }, (_, i) => i + 1);

export function Plan() {
  const { before, setBefore, perWeek, setPerWeek } = useChoice();
  const plan = planFor(before, perWeek);

  return (
    <div className={s.plan}>
      <div className={s.ask}>
        <fieldset className={s.choice}>
          <legend>Have you driven before?</legend>
          <div className={s.segments}>
            {BEFORE.map((b) => (
              <label key={b.id}>
                <input
                  type="radio"
                  name="before"
                  checked={before === b.id}
                  onChange={() => setBefore(b.id)}
                />
                <span>{b.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className={s.choice}>
          <legend>Lessons per week</legend>
          <div className={s.segments}>
            {PER_WEEK.map((n) => (
              <label key={n}>
                <input
                  type="radio"
                  name="per-week"
                  checked={perWeek === n}
                  onChange={() => setPerWeek(n)}
                />
                <span>{n}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className={s.answer} aria-live="polite" aria-atomic="true">
        <p>
          <strong>
            {plan.low} to {plan.high}
          </strong>
          lessons
        </p>
        <p>
          <strong>{monthsText(plan.monthsLow, plan.monthsHigh).replace(/ months?$/, "")}</strong>
          {plan.monthsHigh === 1 ? "month" : "months"}
        </p>
        <p>
          <strong>
            {euro(plan.totalLow)} to {euro(plan.totalHigh)}
          </strong>
          in total
        </p>
      </div>

      <div className={s.marks} aria-hidden="true">
        {MARKS.map((n) => (
          <i key={n} data-is={n <= plan.low ? "sure" : n <= plan.high ? "maybe" : "no"} />
        ))}
      </div>
      <p className={s.marksNote} aria-hidden="true">
        <span>
          <i data-is="sure" /> lessons to count on
        </span>
        <span>
          <i data-is="maybe" /> perhaps these too
        </span>
      </p>

      <table className={s.prices}>
        <caption>Everything in that total</caption>
        <tbody>
          <tr>
            <th scope="row">
              {plan.low} to {plan.high} lessons of 60 minutes, {euro(PRICE.lesson)} each
            </th>
            <td>
              {euro(plan.low * PRICE.lesson)} to {euro(plan.high * PRICE.lesson)}
            </td>
          </tr>
          {FIXED.map((item) => (
            <tr key={item.name}>
              <th scope="row">{item.name}</th>
              <td>{euro(item.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.planEnd}>
        <a className={s.button} href="#sign-up">
          Sign up with this plan
        </a>
        <p>
          An estimate, not a promise. We look at it again together after lesson five. Official exam
          fees go straight to the test office and are not included.
        </p>
      </div>
    </div>
  );
}
