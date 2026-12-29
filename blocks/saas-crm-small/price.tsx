"use client";

import { useState } from "react";
import { Tick } from "./hero";
import s from "./saas-crm-small.module.css";

const PLANS = [
  {
    id: "five",
    name: "Up to five of you",
    price: 29,
    text: "The whole firm for one price. Everything on this page, as many customers as you like.",
  },
  {
    id: "fifteen",
    name: "Up to fifteen",
    price: 59,
    text: "The same, plus separate lists for each crew and a say in who sees the prices.",
  },
];

export function Price() {
  const [plan, setPlan] = useState(PLANS[0]);
  const [mail, setMail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <h2 id="price-title">Two prices, for the firm and not per head.</h2>
      <fieldset className={s.plans}>
        <legend className={s.hidden}>Size of your firm</legend>
        {PLANS.map((p) => (
          <label key={p.id} data-plan={p.id}>
            <input
              type="radio"
              name="plan"
              checked={plan === p}
              onChange={() => setPlan(p)}
              disabled={sent}
            />
            <span className={s.planName}>
              <Tick on={plan === p} />
              {p.name}
            </span>
            <span className={s.planPrice}>
              <b>£{p.price}</b> a month, plus VAT
            </span>
            <span className={s.planText}>{p.text}</span>
          </label>
        ))}
      </fieldset>
      <form
        className={s.start}
        id="start"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
      >
        <p role="status">
          {sent ? (
            <>
              <b>Thank you.</b> This is a demo, so nothing left your browser.
            </>
          ) : (
            <>
              <b>30 days free, no card.</b> After that £{plan.price} a month. Stop in any month.
            </>
          )}
        </p>
        <label>
          <span className={s.hidden}>Your email</span>
          <input
            type="email"
            required
            readOnly={sent}
            autoComplete="email"
            placeholder="you@yourfirm.example"
            value={mail}
            onChange={(e) => setMail(e.target.value)}
          />
        </label>
        {sent ? (
          <button key="again" type="button" className={s.solid} onClick={() => setSent(false)}>
            Change it
          </button>
        ) : (
          <button key="send" type="submit" className={s.solid}>
            Start my list
          </button>
        )}
      </form>
    </section>
  );
}
