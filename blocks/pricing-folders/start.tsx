"use client";

import { type FormEvent, useState } from "react";
import { type Plan, plans } from "./plans";
import s from "./pricing-folders.module.css";

export function Start({
  yearly,
  plan,
  onChoose,
}: {
  yearly: boolean;
  plan: Plan["id"];
  onChoose: (id: Plan["id"]) => void;
}) {
  const [sent, setSent] = useState("");
  const chosen = plans.find((p) => p.id === plan) ?? plans[0];

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("email")));
  };

  return (
    <footer id="start" className={s.start}>
      <h2 className={s.closing}>Bring the shoebox. We’ll bring the folders.</h2>
      <form className={s.form} onSubmit={send}>
        <fieldset className={s.chips}>
          <legend>Start with</legend>
          {plans.map((p) => (
            <label key={p.id} data-plan={p.id}>
              <input
                type="radio"
                name="plan"
                value={p.id}
                checked={p.id === plan}
                onChange={() => onChoose(p.id)}
              />
              {p.name}
            </label>
          ))}
        </fieldset>
        <div className={s.field}>
          <label htmlFor="folders-email">Email</label>
          <input
            id="folders-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@yourshop.com"
            required
          />
          <button type="submit">Book a first call</button>
        </div>
        <p role="status" className={s.status}>
          {sent
            ? `Thanks. We’ll write to ${sent} today with three times to talk.`
            : `${chosen.name} is $${yearly ? chosen.yearly : chosen.monthly} a month${yearly ? ", paid yearly" : ""}. The first call is free.`}
        </p>
      </form>
      <p className={s.sign}>Pennywick, bookkeepers in Leith since 2014</p>
    </footer>
  );
}
