"use client";

import { type FormEvent, useState } from "react";
import s from "./saas-delivery-route.module.css";

export function Start() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"open" | "wrong" | "done">("open");

  function send(e: FormEvent) {
    e.preventDefault();
    setState(/^\S+@\S+\.\S+$/.test(email.trim()) ? "done" : "wrong");
  }

  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      <svg viewBox="0 30 1000 560" aria-hidden="true">
        <use href="#homeby-loop" strokeWidth="7" />
      </svg>
      <div className={s.startBox}>
        <h2 id="start-title">Try it on tomorrow&rsquo;s round</h2>
        {state === "done" ? (
          <p className={s.sent} role="status">
            Thank you. A link is on its way to {email.trim()}. Have your addresses ready.
          </p>
        ) : (
          <form onSubmit={send} noValidate>
            <label htmlFor="start-email">Work email</label>
            <div>
              <input
                id="start-email"
                type="email"
                autoComplete="email"
                value={email}
                aria-invalid={state === "wrong"}
                aria-describedby="start-hint"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setState("open");
                }}
              />
              <button type="submit">Start free</button>
            </div>
            <p id="start-hint" role={state === "wrong" ? "alert" : undefined}>
              {state === "wrong"
                ? "That does not look like an email address yet."
                : "14 days, no card, then from £24 a month."}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
