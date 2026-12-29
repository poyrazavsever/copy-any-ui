"use client";

import { useEffect, useRef, useState } from "react";
import s from "./saas-shifts.module.css";

export function Start() {
  const [done, setDone] = useState<{ place: string; email: string } | null>(null);
  const message = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (done) message.current?.focus();
  }, [done]);

  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      {done ? (
        <div className={s.done}>
          <h2 id="start-title" ref={message} tabIndex={-1}>
            {done.place} has an empty week now
          </h2>
          <p>
            We sent a link to {done.email}. Add your people, then drag the first shift.{" "}
            <button type="button" onClick={() => setDone(null)}>
              Change the address
            </button>
          </p>
        </div>
      ) : (
        <>
          <div>
            <h2 id="start-title">Plan next week in it</h2>
            <p>30 days free, no card. If it is not for you, do nothing and it ends by itself.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setDone({
                place: String(data.get("place")).trim() || "Your place",
                email: String(data.get("email")),
              });
            }}
          >
            <label>
              Name of your place
              <input name="place" required maxLength={40} autoComplete="organization" />
            </label>
            <label>
              Your email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <button type="submit" className={s.button}>
              Start free
            </button>
          </form>
        </>
      )}
    </section>
  );
}
