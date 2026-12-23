"use client";

import { type FormEvent, useState } from "react";
import s from "./gym.module.css";
import { usePlan } from "./plan";

export function FirstForm() {
  const { sessions, classes, price } = usePlan();
  const [sent, setSent] = useState("");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSent(`${data.get("day")} at ${data.get("time")}`);
  }

  if (sent)
    return (
      <div className={s.sent} role="status">
        <p>See you {sent}.</p>
        <p>Flat shoes, a T-shirt, nothing else. The bar is already out.</p>
        <button type="button" className={s.btnGhost} onClick={() => setSent("")}>
          Change the time
        </button>
      </div>
    );

  return (
    <form className={s.form} onSubmit={submit}>
      <div className={s.formRow}>
        <label>
          Day
          <select name="day" defaultValue="Monday">
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label>
          Time
          <select name="time" defaultValue="18:30">
            {["07:00", "09:30", "12:15", "18:30"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Your email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="name@mail.com"
        />
      </label>
      <button type="submit" className={s.btnLight}>
        Book it, free
      </button>
      <p className={s.formNote}>
        After that: {sessions} {sessions === 1 ? "session" : "sessions"} a week
        {classes.length > 0 &&
          ` with ${classes.length} ${classes.length === 1 ? "class" : "classes"}`}
        , £{price} a month. Stop any month.
      </p>
    </form>
  );
}
