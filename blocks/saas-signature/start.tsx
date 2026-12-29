"use client";

import { useState } from "react";
import s from "./saas-signature.module.css";

export function Start() {
  const [sent, setSent] = useState("");
  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      <h2 id="start-title">Your turn to send one.</h2>
      {sent ? (
        <p className={s.sent} role="status">
          Thank you. A link is on its way to <b>{sent}</b>. Three documents are waiting, no card
          needed.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(String(new FormData(e.currentTarget).get("email")));
          }}
        >
          <label htmlFor="start-email">Your email</label>
          <div>
            <input
              id="start-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@yourfirm.example"
            />
            <button type="submit" className={s.button}>
              Start free
            </button>
          </div>
          <p>Three documents free, no card needed.</p>
        </form>
      )}
    </section>
  );
}
