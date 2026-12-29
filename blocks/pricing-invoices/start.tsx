"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./pricing-invoices.module.css";

/** The sign-up form is an invoice, for nothing. */
export function Start() {
  const [sent, setSent] = useState("");
  const done = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("email")));
  };

  return (
    <form className={s.sheet} onSubmit={submit}>
      <p className={s.sheetHead}>
        <b>Invoice</b>
        <span>No. 0001</span>
      </p>
      {sent ? (
        <p ref={done} className={s.done} tabIndex={-1}>
          <b>On its way.</b> We sent a sign-in link to {sent}.
        </p>
      ) : (
        <label className={s.email}>
          Billed to
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@yourshop.example"
          />
        </label>
      )}
      <dl>
        <div>
          <dt>Halfsheet Free, 10 invoices a month</dt>
          <dd>£0.00</dd>
        </div>
        <div>
          <dt>Setting up</dt>
          <dd>£0.00</dd>
        </div>
        <div className={s.due}>
          <dt>To pay</dt>
          <dd>£0.00</dd>
        </div>
      </dl>
      {!sent && (
        <button className={s.button} type="submit">
          Open my account
        </button>
      )}
    </form>
  );
}
