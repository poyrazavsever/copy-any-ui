"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import s from "./language-school.module.css";

/** Name, email, one button. The same small form keeps a course place and a free seat. */
export function SignUp({
  action,
  done,
  focus = false,
}: {
  action: string;
  done: (name: string) => ReactNode;
  focus?: boolean;
}) {
  const id = useId();
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (focus) first.current?.focus({ preventScroll: true });
  }, [focus]);
  useEffect(() => {
    if (sent) thanks.current?.focus({ preventScroll: true });
  }, [sent]);

  if (sent) {
    return (
      <p className={s.thanks} role="status" tabIndex={-1} ref={thanks}>
        {done(name.trim().split(/\s+/)[0])}
      </p>
    );
  }
  return (
    <form
      className={s.signUp}
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) setSent(true);
      }}
    >
      <label htmlFor={`${id}-name`}>
        Your name
        <input
          id={`${id}-name`}
          ref={first}
          name="name"
          autoComplete="name"
          required
          pattern=".*\S.*"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label htmlFor={`${id}-email`}>
        Email
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" required />
      </label>
      <button type="submit" className={s.button}>
        {action}
      </button>
    </form>
  );
}
