"use client";

import { type FormEvent, useRef, useState } from "react";
import s from "./saas-loyalty.module.css";

export function Start() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "bad" | "sent">("idle");
  const field = useRef<HTMLInputElement>(null);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const good = /^\S+@\S+\.\S+$/.test(email.trim());
    setState(good ? "sent" : "bad");
    if (!good) field.current?.focus();
  };

  if (state === "sent")
    return (
      <p className={s.sent} role="status">
        Done. The link to your card is on its way to {email.trim()}.
      </p>
    );

  return (
    <form className={s.form} onSubmit={send} noValidate>
      <label htmlFor="thump-email">Your email</label>
      <input
        id="thump-email"
        ref={field}
        type="email"
        autoComplete="email"
        placeholder="you@shop.example"
        value={email}
        aria-invalid={state === "bad"}
        aria-describedby="thump-help"
        onChange={(e) => {
          setEmail(e.target.value);
          setState("idle");
        }}
      />
      <button type="submit">Make my card</button>
      <p id="thump-help" role="alert">
        {state === "bad" ? "That address looks incomplete." : ""}
      </p>
    </form>
  );
}
