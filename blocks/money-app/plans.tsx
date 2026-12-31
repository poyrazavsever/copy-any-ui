"use client";

import { type FormEvent, useState } from "react";
import s from "./money-app.module.css";

const MONTH = 3;
const YEAR = 30;

export function Plans() {
  const [yearly, setYearly] = useState(false);
  const [plan, setPlan] = useState("Free");
  const [sent, setSent] = useState(false);

  function start(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <section className={s.plans} id="plans" aria-labelledby="plans-title">
      <h2 id="plans-title">Free is a whole app</h2>
      <fieldset className={s.choice}>
        <legend className={s.hidden}>Pay for Plus</legend>
        {["By the month", "By the year"].map((name, i) => (
          <label key={name}>
            <input
              type="radio"
              name="pay"
              checked={yearly === Boolean(i)}
              onChange={() => setYearly(Boolean(i))}
            />
            <span className={s.option}>{name}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.free}>
        <p className={s.price}>£0</p>
        <h3>Free</h3>
        <p>
          The number that is left, every bill, one pot. For one person, for as long as you like.
        </p>
        <button type="button" onClick={() => setPlan("Free")} aria-pressed={plan === "Free"}>
          {plan === "Free" ? "Chosen" : "Choose Free"}
        </button>
      </div>
      <div className={s.plus}>
        <p className={s.price}>
          £{yearly ? YEAR : MONTH}
          <span>{yearly ? "a year" : "a month"}</span>
        </p>
        <h3>Plus</h3>
        <p>
          As many pots as you need, a home for two, and next month before it starts.{" "}
          {yearly
            ? `That is £${(YEAR / 12).toFixed(2)} a month, £${MONTH * 12 - YEAR} less over the year.`
            : "Stop whenever you want; your pots stay readable."}
        </p>
        <button type="button" onClick={() => setPlan("Plus")} aria-pressed={plan === "Plus"}>
          {plan === "Plus" ? "Chosen" : "Choose Plus"}
        </button>
      </div>
      {sent ? (
        <p className={s.sent} role="status">
          Good. The link to start with {plan} is on its way to your inbox.
        </p>
      ) : (
        <form onSubmit={start}>
          <label>
            <span>Email, for the link to the app</span>
            <input type="email" required autoComplete="email" />
          </label>
          <button type="submit" className={s.button}>
            Start with {plan}
          </button>
        </form>
      )}
    </section>
  );
}
