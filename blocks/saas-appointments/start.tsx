"use client";

import { type FormEvent, useState } from "react";
import s from "./saas-appointments.module.css";

export function Start() {
  const [state, setState] = useState<"empty" | "wrong" | "done">("empty");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const mail = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    setState(/^\S+@\S+\.\S+$/.test(mail) ? "done" : "wrong");
  };
  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      <h2 id="start-title">Try it next Friday</h2>
      <form onSubmit={submit} noValidate>
        <label htmlFor="start-email">Your email</label>
        <div>
          <input
            id="start-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@salon.example"
            aria-invalid={state === "wrong" || undefined}
            aria-describedby="start-note"
            onChange={() => state !== "empty" && setState("empty")}
          />
          <button type="submit" className={s.solid}>
            Start free
          </button>
        </div>
        <p id="start-note" role="status" data-state={state}>
          {state === "done"
            ? "Thank you. The link to your empty diary is on its way."
            : state === "wrong"
              ? "This address looks incomplete. It needs an @ and an ending."
              : "30 days free, no card. After that it stops by itself unless you say yes."}
        </p>
      </form>
    </section>
  );
}
