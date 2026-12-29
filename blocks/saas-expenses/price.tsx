"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { PRICE_PER_PERSON, pounds } from "./data";
import s from "./saas-expenses.module.css";

export function Price() {
  const [people, setPeople] = useState(6);
  const [state, setState] = useState<"idle" | "bad" | "sent">("idle");
  const [email, setEmail] = useState("");
  const field = useRef<HTMLInputElement>(null);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const good = /^\S+@\S+\.\S+$/.test(email.trim());
    setState(good ? "sent" : "bad");
    if (!good) field.current?.focus();
  };

  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <h2 id="price-title">Two prices</h2>
      <div className={s.plans}>
        <div>
          <p className={s.big}>£0</p>
          <h3>On your own</h3>
          <p>One person, ten receipts a month, mileage and the CSV. For as long as you like.</p>
        </div>
        <div>
          <p className={s.big}>£{PRICE_PER_PERSON / 100}</p>
          <h3>Each person, each month</h3>
          <p>No limit on receipts. Card matching, team limits and the manager view. Plus VAT.</p>
          <fieldset className={s.count}>
            <legend className={s.hidden}>How many people</legend>
            <button
              type="button"
              aria-label="One person fewer"
              disabled={people <= 2}
              onClick={() => setPeople(people - 1)}
            >
              <Minus size={20} aria-hidden="true" />
            </button>
            <output>{people} people</output>
            <button
              type="button"
              aria-label="One person more"
              disabled={people >= 99}
              onClick={() => setPeople(people + 1)}
            >
              <Plus size={20} aria-hidden="true" />
            </button>
            <b>{pounds(people * PRICE_PER_PERSON)} a month</b>
          </fieldset>
        </div>
      </div>
      <div className={s.join} id="start">
        {state === "sent" ? (
          <p role="status" className={s.joined}>
            Done. We sent a link to {email.trim()}.
          </p>
        ) : (
          <form onSubmit={send} noValidate>
            <label htmlFor="expense-email">Start free, no card needed</label>
            <input
              id="expense-email"
              ref={field}
              type="email"
              autoComplete="email"
              placeholder="you@work.example"
              value={email}
              aria-invalid={state === "bad"}
              aria-describedby="expense-email-help"
              onChange={(e) => {
                setEmail(e.target.value);
                setState("idle");
              }}
            />
            <button type="submit" className={s.solid}>
              Send me the link
            </button>
            <p id="expense-email-help" role="alert">
              {state === "bad" ? "That address looks incomplete." : ""}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
