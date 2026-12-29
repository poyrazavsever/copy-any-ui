"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./saas-pos.module.css";

const EVENINGS = ["Monday", "Tuesday", "Wednesday", "Thursday"];

export function Booking() {
  const [evening, setEvening] = useState("Tuesday");
  const [sent, setSent] = useState("");
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("cafe")).trim() || "your café");
  };

  if (sent)
    return (
      <div className={s.booking} ref={done} tabIndex={-1} role="status">
        <h3>
          {evening} at five, {sent}.
        </h3>
        <p>
          We will write today to agree the week. Until then, take a photo of your menu. Nothing is
          charged before the morning after.
        </p>
        <button type="button" className={s.solid} onClick={() => setSent("")}>
          Change something
        </button>
      </div>
    );

  return (
    <form className={s.booking} id="start" onSubmit={submit}>
      <h3>Pick your evening</h3>
      <fieldset className={s.evenings}>
        <legend className={s.hidden}>Evening</legend>
        {EVENINGS.map((d) => (
          <label key={d}>
            <input
              type="radio"
              name="evening"
              value={d}
              checked={evening === d}
              onChange={() => setEvening(d)}
            />
            <span>{d}</span>
          </label>
        ))}
      </fieldset>
      <label className={s.field}>
        Name of the café
        <input name="cafe" required autoComplete="organization" maxLength={40} />
      </label>
      <label className={s.field}>
        Your email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <button type="submit" className={s.solid}>
        Ask for {evening}
      </button>
    </form>
  );
}
