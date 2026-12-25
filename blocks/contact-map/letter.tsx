"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./contact-map.module.css";

export function Letter() {
  const [from, setFrom] = useState<string | null>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (from !== null) thanks.current?.focus();
  }, [from]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFrom(String(new FormData(e.currentTarget).get("name")).trim().split(" ")[0]);
  };

  if (from !== null)
    return (
      <div className={s.thanks}>
        <h2 ref={thanks} tabIndex={-1}>
          Thank you, {from}.
        </h2>
        <p>We read letters in the evening and answer the next morning.</p>
        <button type="button" onClick={() => setFrom(null)}>
          write another
        </button>
      </div>
    );

  return (
    <form className={s.letter} onSubmit={send}>
      <label>
        <span>name</span>
        <input name="name" autoComplete="name" placeholder=" " required />
      </label>
      <label>
        <span>e-mail</span>
        <input name="email" type="email" autoComplete="email" placeholder=" " required />
      </label>
      <label>
        <span>what is wrong with the lamp?</span>
        <textarea name="message" rows={2} placeholder=" " required />
      </label>
      <button type="submit">send</button>
    </form>
  );
}
