"use client";

import { useState } from "react";
import s from "./saas-stock.module.css";

export function Start() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return (
    <div className={s.start} id="start">
      <h2>Start with one shelf</h2>
      {done ? (
        <p role="status">
          Your link is on its way to <b>{email}</b>. Open it on the phone you want to scan with.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
        >
          <p>Free for 30 days, no card. If you stop, your list leaves with you as a spreadsheet.</p>
          <label htmlFor="start-email">Your email</label>
          <input
            id="start-email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@yourshop.example"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit">Send me the link</button>
        </form>
      )}
    </div>
  );
}
