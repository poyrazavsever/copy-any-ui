"use client";

import { useRef, useState } from "react";
import s from "./saas-helpdesk.module.css";

export function Start() {
  const [mail, setMail] = useState("");
  const [sent, setSent] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      <h2 id="start-title">Write to us, once</h2>
      <form
        className={s.note}
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
      >
        <p className={s.to}>To Lettertray</p>
        <label>
          <span>Hello, please open an inbox for</span>
          <input
            ref={field}
            type="email"
            required
            readOnly={sent}
            autoComplete="email"
            placeholder="you@yourshop.example"
            value={mail}
            onChange={(e) => setMail(e.target.value)}
          />
        </label>
        <div className={s.noteFoot}>
          <p role="status">
            {sent
              ? "Thank you. This is a demo, so nothing left your browser."
              : "Free for 21 days. No card. It ends by itself."}
          </p>
          {sent ? (
            <button
              key="change"
              type="button"
              className={s.line}
              onClick={() => {
                setSent(false);
                field.current?.focus();
              }}
            >
              Change it
            </button>
          ) : (
            <button key="send" type="submit" className={s.solid}>
              Start free
            </button>
          )}
        </div>
        {sent && (
          <span className={s.stamp} data-tall="" aria-hidden="true">
            Sent
          </span>
        )}
      </form>
    </section>
  );
}
