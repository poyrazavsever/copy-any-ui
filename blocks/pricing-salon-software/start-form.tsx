"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./pricing-salon-software.module.css";
import { useSalon } from "./salon";
import { chairsText, plans, pounds } from "./sums";

export function StartForm() {
  const { chairs, chosen, pick, cost, period, best } = useSalon();
  const [sent, setSent] = useState<{ salon: string; email: string } | null>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSent({ salon: String(data.get("salon")).trim(), email: String(data.get("email")).trim() });
  };

  if (sent) {
    return (
      <div className={s.done} ref={done} tabIndex={-1} role="status">
        <h3>{sent.salon} has a diary.</h3>
        <p>
          The link is on its way to {sent.email}. {chairsText(chairs)} on {chosen.name}, free for 30
          days.
        </p>
        <button type="button" className={s.again} onClick={() => setSent(null)}>
          Change something
        </button>
      </div>
    );
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <fieldset className={s.pick}>
        <legend>Plan for {chairsText(chairs)}</legend>
        {plans.map((p) => (
          <label key={p.id} data-off={chairs > p.upTo}>
            <input
              type="radio"
              name="plan"
              checked={p.id === chosen.id}
              disabled={chairs > p.upTo}
              onChange={() => pick(p.id)}
            />
            <span>
              <b>{p.name}</b>
              {chairs > p.upTo
                ? `up to ${p.upTo}`
                : `${pounds(cost(p))}${p.id === best.id ? ", cheapest" : ""}`}
            </span>
          </label>
        ))}
      </fieldset>
      <label className={s.field}>
        Salon name
        <input name="salon" required pattern=".*\S.*" autoComplete="organization" />
      </label>
      <label className={s.field}>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <button type="submit" className={s.submit}>
        Start 30 free days
      </button>
      <p>
        Then {pounds(cost(chosen))} a {period} plus VAT, only if you stay. No card now.
      </p>
    </form>
  );
}
