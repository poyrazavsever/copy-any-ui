"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./law.module.css";

export function Letter() {
  const [sent, setSent] = useState("");
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
  }, [sent]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    setSent(name.split(" ")[0] || "there");
  };

  return (
    <section className={s.write} id="ask" aria-labelledby="ask-title">
      <div className={s.detail} aria-hidden="true" />
      <div className={s.letter}>
        <h2 id="ask-title">Tell us what arrived</h2>
        {sent ? (
          <div ref={done} tabIndex={-1} className={s.sent}>
            <p>
              Dear {sent}, your letter is on Miriam’s desk. One of us will ring before the end of
              the next working day.
            </p>
            <p>Until then, do not sign anything.</p>
            <button type="button" onClick={() => setSent("")}>
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <label>
              Your name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Phone or email
              <input name="reach" autoComplete="email" required />
            </label>
            <label>
              What it says, and when it came
              <textarea name="matter" rows={4} required />
            </label>
            <button type="submit" className={s.send}>
              Send the letter
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
