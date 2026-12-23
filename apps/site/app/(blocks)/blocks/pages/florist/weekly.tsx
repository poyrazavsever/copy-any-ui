"use client";

import { type FormEvent, useState } from "react";
import { Bunch } from "./bunch";
import s from "./florist.module.css";
import type { Stems } from "./stems";

const plans: { id: string; name: string; price: string; stems: Stems }[] = [
  {
    id: "small",
    name: "Weekly, small",
    price: "€28 a week",
    stems: {
      flowers: [
        "yellow-tulip",
        "orange-tulip",
        "poppy",
        "orange-tulip",
        "ranunculus",
        "yellow-tulip",
      ],
      leaves: 2,
    },
  },
  {
    id: "large",
    name: "Weekly, large",
    price: "€45 a week",
    stems: {
      flowers: [
        "poppy",
        "anemone",
        "ranunculus",
        "orange-tulip",
        "ranunculus",
        "poppy",
        "anemone",
        "poppy",
        "butter-ranunculus",
        "ranunculus",
        "anemone",
        "orange-tulip",
      ],
      leaves: 6,
    },
  },
  {
    id: "fortnight",
    name: "Every two weeks",
    price: "€32 each time",
    stems: {
      flowers: [
        "ranunculus",
        "ranunculus",
        "anemone",
        "anemone",
        "ranunculus",
        "ranunculus",
        "anemone",
        "ranunculus",
      ],
      leaves: 4,
    },
  },
];

export function Weekly() {
  const [plan, setPlan] = useState("large");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"open" | "wrong" | "sent">("open");
  const chosen = plans.find((p) => p.id === plan) ?? plans[1];

  function submit(e: FormEvent) {
    e.preventDefault();
    setState(/^\S+@\S+\.\S+$/.test(email) ? "sent" : "wrong");
  }

  return (
    <div className={s.weekly}>
      <div className={s.weeklyArt}>
        <Bunch key={plan} stems={chosen.stems} label={`${chosen.name} bunch in a glass jar`} />
      </div>
      <div>
        <h2 id="weekly-title">Something new in the jar each week, from €28.</h2>
        <p>
          Whatever looked best at the market that morning, on your table by noon. Skip a week when
          you are away.
        </p>
        {state === "sent" ? (
          <p className={s.sent} role="status">
            <b>{chosen.name}, starting this Friday.</b>
            We have written to {email} with the details.
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <fieldset className={s.plans}>
              <legend className={s.srOnly}>How often</legend>
              {plans.map((p) => (
                <label key={p.id}>
                  <input
                    type="radio"
                    name="plan"
                    value={p.id}
                    checked={plan === p.id}
                    onChange={() => setPlan(p.id)}
                  />
                  <span>
                    {p.name}
                    <b>{p.price}</b>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className={s.mail}>
              <label htmlFor="weekly-mail">Your email</label>
              <input
                id="weekly-mail"
                type="email"
                autoComplete="email"
                value={email}
                aria-invalid={state === "wrong"}
                aria-describedby="weekly-hint"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setState("open");
                }}
              />
              <button type="submit" className={s.button}>
                Start on Friday
              </button>
            </div>
            <p id="weekly-hint" className={s.hint} role="alert">
              {state === "wrong" && "That address is missing something."}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
