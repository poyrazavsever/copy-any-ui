"use client";

import { EXTRAS, pounds } from "./hostel";
import { useStay } from "./stay";
import s from "./town-hostel.module.css";

const FREE = [
  "Sheets and a duvet",
  "hot showers",
  "a locker",
  "wifi on every floor",
  "tea and coffee",
  "the whole kitchen",
  "bike parking",
  "a bag store before and after",
  "a hairdryer at the desk",
];

export function Extras() {
  const { extras, toggle, sums, plan, nights } = useStay();
  return (
    <section className={s.extras} id="costs" aria-labelledby="costs-title">
      <div className={s.free}>
        <h2 id="costs-title">Free is most of it</h2>
        <p>{FREE.join(", ")}.</p>
      </div>
      <div className={s.paid}>
        <h3>These five cost extra</h3>
        <ul>
          {EXTRAS.map((extra) => (
            <li key={extra.id}>
              <button
                type="button"
                role="switch"
                aria-checked={extras.includes(extra.id)}
                aria-label={`${extra.name}, ${pounds(extra.price)} ${extra.per}`}
                onClick={() => toggle(extra.id)}
              >
                <span className={s.what}>
                  <b>{extra.name}</b>
                  <span>{extra.note}</span>
                </span>
                <span className={s.price}>
                  <b>{pounds(extra.price)}</b>
                  <span>{extra.per}</span>
                </span>
                <i aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <p className={s.soFar} aria-live="polite">
          <span>
            Your {nights} {nights === 1 ? "night" : "nights"}
            {plan.whole ? " for two" : ""}
            {sums.added.length ? ", with extras" : ", nothing added"}
          </span>
          <b>{pounds(sums.total)}</b>
        </p>
      </div>
    </section>
  );
}
