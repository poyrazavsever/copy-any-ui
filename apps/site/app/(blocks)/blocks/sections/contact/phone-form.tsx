"use client";

import { type FormEvent, useRef, useState } from "react";
import s from "./contact.module.css";
import { Handset, type HandsetApi } from "./handset";

export function PhoneForm() {
  const phone = useRef<HandsetApi | null>(null);
  const status = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const full = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    setName(full.split(/\s+/)[0] ?? "");
    setSent(true);
    phone.current?.ring();
    window.setTimeout(() => status.current?.focus({ preventScroll: true }), 0);
  };

  const again = () => {
    setSent(false);
    window.setTimeout(() => first.current?.focus({ preventScroll: true }), 0);
  };

  return (
    <div className={s.panel}>
      <Handset api={phone} />
      <div className={s.side}>
        {sent ? (
          <div className={s.done} ref={status} role="status" tabIndex={-1}>
            <h2 id="contact-title">It’s ringing.</h2>
            <p>
              Thanks{name ? `, ${name}` : ""}. Odile picks these up herself and answers by noon.
            </p>
            <button type="button" className={s.again} onClick={again}>
              Write another
            </button>
          </div>
        ) : (
          <form className={s.form} onSubmit={submit}>
            <h2 id="contact-title">Give us a ring.</h2>
            <p>Or leave a note and we’ll call you back.</p>
            <label htmlFor="contact-name">Your name</label>
            <input ref={first} id="contact-name" name="name" autoComplete="name" required />
            <label htmlFor="contact-email">Email</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" required />
            <label htmlFor="contact-note">What’s it about?</label>
            <textarea id="contact-note" name="note" rows={4} required />
            <button type="submit" className={s.send}>
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
