"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./grocer-corner.module.css";

export function Ask() {
  const [noted, setNoted] = useState("");
  const answer = useRef<HTMLParagraphElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const again = useRef(false);

  useEffect(() => {
    if (noted) answer.current?.focus();
    else if (again.current) field.current?.focus();
  }, [noted]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const what = String(new FormData(e.currentTarget).get("what")).trim();
    if (what) setNoted(what);
  };

  return (
    <section className={s.ask} aria-labelledby="ask-title" data-behind>
      <h2 id="ask-title">Not on the shelf?</h2>
      {noted ? (
        <div className={s.noted}>
          <p ref={answer} tabIndex={-1}>
            Noted: <b>{noted}</b>. We go to the wholesaler on Tuesday and Friday mornings and will
            text you when it is in.
          </p>
          <button
            type="button"
            className={s.outline}
            onClick={() => {
              again.current = true;
              setNoted("");
            }}
          >
            Ask for something else
          </button>
        </div>
      ) : (
        <form onSubmit={send}>
          <div>
            <label htmlFor="ask-what">Could you get in</label>
            <input
              ref={field}
              id="ask-what"
              name="what"
              placeholder="rye bread, cat litter, lime pickle"
              maxLength={60}
              autoComplete="off"
              required
            />
          </div>
          <div>
            <label htmlFor="ask-phone">and text me on</label>
            <input
              id="ask-phone"
              name="phone"
              type="tel"
              placeholder="01632 960111"
              pattern="[0-9 +]{9,16}"
              title="A phone number, digits and spaces"
              autoComplete="tel"
              required
            />
          </div>
          <button type="submit" className={s.send}>
            Leave the note
          </button>
        </form>
      )}
    </section>
  );
}
