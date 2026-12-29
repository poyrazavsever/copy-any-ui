"use client";

import { type FormEvent, useRef, useState } from "react";
import s from "./saas-invoices.module.css";

type Plan = "Free" | "Solo";

const ROWS: [string, string, string][] = [
  ["Invoices a month", "5", "No limit"],
  ["Reminders", "You press send", "On the days you choose"],
  ["Late payers view", "Yes", "Yes"],
  ["Bank matching", "No", "One account"],
  ["People who can log in", "1", "1, plus your accountant"],
  ["Payroll, stock, VAT returns", "No", "No"],
];

export function Plans() {
  const [plan, setPlan] = useState<Plan>("Free");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "wrong" | "done">("idle");
  const field = useRef<HTMLInputElement>(null);

  const pick = (next: Plan) => {
    setPlan(next);
    if (state === "done") setState("idle");
    requestAnimationFrame(() => field.current?.focus());
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const fine = /^\S+@\S+\.\S+$/.test(email.trim());
    setState(fine ? "done" : "wrong");
    if (!fine) field.current?.focus();
  };

  return (
    <section className={s.plans} id="prices" aria-labelledby="plans-title">
      <h2 id="plans-title">Two plans, and what they leave out</h2>
      <table>
        <thead>
          <tr>
            <td />
            {(["Free", "Solo"] as Plan[]).map((name) => (
              <th scope="col" key={name} data-picked={plan === name || undefined}>
                <span className={s.planName}>{name}</span>
                <span className={s.price}>{name === "Free" ? "£0" : "£9"}</span>
                <span className={s.per}>
                  {name === "Free" ? "for as long as you like" : "a month plus VAT"}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([what, free, solo]) => (
            <tr key={what}>
              <th scope="row">{what}</th>
              <td>{free}</td>
              <td>{solo}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td />
            {(["Free", "Solo"] as Plan[]).map((name) => (
              <td key={name}>
                <button
                  type="button"
                  className={plan === name ? s.solid : s.quiet}
                  aria-pressed={plan === name}
                  onClick={() => pick(name)}
                >
                  Pick {name}
                </button>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>

      <form className={s.join} id="start" onSubmit={submit} noValidate>
        {state === "done" ? (
          <p className={s.joined} role="status">
            Done. The link to your {plan} account is on its way to {email.trim()}.
          </p>
        ) : (
          <>
            <label htmlFor="join-email">
              Start on {plan}. {plan === "Free" ? "No card needed." : "First month on us."}
            </label>
            <div>
              <input
                ref={field}
                id="join-email"
                type="email"
                autoComplete="email"
                placeholder="you@yourtrade.example"
                value={email}
                aria-invalid={state === "wrong"}
                aria-describedby="join-problem"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setState("idle");
                }}
              />
              <button type="submit" className={s.solid}>
                Send me the link
              </button>
            </div>
            <p id="join-problem" className={s.problem} role="alert">
              {state === "wrong" ? "That email address looks incomplete." : ""}
            </p>
          </>
        )}
      </form>
    </section>
  );
}
