"use client";

import type { CSSProperties } from "react";
import { useChoice } from "./choice";
import { monthly, type PassId, passes, pounds, rates, table, tallest, times } from "./passes";
import { Plates } from "./plates";
import s from "./pricing-gym.module.css";

const called: Record<PassId, string> = {
  book: "books of ten",
  monthly: "the monthly pass",
  yearly: "the yearly pass",
};

export function First() {
  const { visits, rate, best, setVisits, setRate, pick } = useChoice();
  const take = (id: PassId) => {
    pick(id);
    document.getElementById("join")?.scrollIntoView();
  };
  const sums = monthly(rate, visits);
  const t = table[rate];
  const next = passes
    .filter((p) => p.id !== best)
    .reduce((a, b) => (sums[b.id] < sums[a.id] ? b : a));
  const detail: Record<PassId, string> = {
    book: `${pounds(t.book)} for ten visits, good for a year.`,
    monthly: `${pounds(t.month)} a month with two visits a week, ${pounds(t.extra)} for each one more.`,
    yearly: `${pounds(t.year)} once a year, as many visits as you like.`,
  };

  return (
    <section className={s.first} aria-labelledby="first-title">
      <div className={s.ask}>
        <h1 id="first-title">How often a week will you train?</h1>
        <Plates count={visits} onPick={setVisits} />
        <fieldset className={s.numbers}>
          <legend className={s.hidden}>Visits a week</legend>
          {times.map((name, i) => (
            <label key={name}>
              <input
                type="radio"
                name="gym-visits"
                checked={visits === i + 1}
                aria-label={`${name} a week`}
                onChange={() => setVisits(i + 1)}
              />
              <span>{i + 1}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.answer} aria-live="polite">
          For training <b>{times[visits - 1]}</b> a week, {called[best]}{" "}
          {best === "book" ? "cost" : "costs"} least. You keep{" "}
          <b>{pounds(sums[next.id] - sums[best])} a month</b> compared with {called[next.id]}.
        </p>
      </div>

      <div className={s.prices}>
        <fieldset className={s.rates}>
          <legend className={s.hidden}>Which price</legend>
          {rates.map((r) => (
            <label key={r.id}>
              <input
                type="radio"
                name="gym-rate"
                checked={rate === r.id}
                onChange={() => setRate(r.id)}
              />
              <span>{r.name}</span>
            </label>
          ))}
          <p>{rates.find((r) => r.id === rate)?.note}</p>
        </fieldset>

        <ul className={s.columns}>
          {passes.map((p) => (
            <li key={p.id} data-best={p.id === best}>
              <div className={s.slot}>
                <div
                  className={s.column}
                  style={{ "--part": sums[p.id] / tallest } as CSSProperties}
                >
                  <p className={s.price}>
                    {pounds(sums[p.id])}
                    <small> a month</small>
                  </p>
                </div>
              </div>
              <h2>{p.name}</h2>
              <p>{detail[p.id]}</p>
              <button type="button" onClick={() => take(p.id)}>
                Take this one<span className={s.hidden}>, {p.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className={s.scale}>Height is the price of an average month at your number of visits.</p>
      </div>
    </section>
  );
}
