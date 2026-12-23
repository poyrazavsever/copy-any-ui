"use client";

import { useState } from "react";
import s from "./membership-card.module.css";

export function Join() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <form
      className={s.form}
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className={s.fields} data-sent={sent || undefined} inert={sent}>
        <label className={s.srOnly} htmlFor="membership-email">
          Your email
        </label>
        <input
          id="membership-email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit">Join</button>
      </div>
      <p className={s.sent} role="status">
        {sent && "Lovely. Look out for a small, heavy envelope."}
      </p>
    </form>
  );
}
